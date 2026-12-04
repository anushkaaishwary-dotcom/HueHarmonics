from google import genai
from dotenv import load_dotenv
from pydantic import BaseModel

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

from gradio_client import Client, handle_file

import os
import shutil
import tempfile
import random
load_dotenv()

app = FastAPI()
class PromptRequest(BaseModel):
    prompt: str

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "https://hueharmonics-frontend-i10oadk32-ctrlfreaks5.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect to FLUX
client = Client("Xurxowsky/flux2-klein-4b-playground")


@app.get("/")
def home():
    return {"message": "HueHarmonics backend is running!"}
@app.post("/improve-prompt")
def improve_prompt(request: PromptRequest):

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is missing."
        )

    if not request.prompt.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a prompt."
        )

    try:
        gemini_client = genai.Client(api_key=api_key)

        interaction = gemini_client.interactions.create(
            model="gemini-3.5-flash-lite",
            input=f"""
            You are an expert image editing prompt assistant.

            Improve the following image editing prompt.

            Instructions:
            - Preserve the user's original idea.
            - Make the prompt more detailed and descriptive.
            - Include lighting, colours, textures and visual details.
            - Do not introduce unrelated objects or changes.
            - Return only the improved prompt.

            Original prompt: {request.prompt}
            """
        )

        return {
            "improved_prompt": interaction.output_text.strip()
        }

    except Exception as e:
        print("GEMINI ERROR:", repr(e))

        raise HTTPException(
            status_code=500,
            detail="Could not improve the prompt. Please try again."
        )


@app.post("/generate-image")
async def generate_image(
    image: UploadFile = File(...),
    prompt: str = Form(...)
):

    temp_dir = tempfile.mkdtemp()

    try:
        # Save uploaded image
        filename = os.path.basename(image.filename or "input.jpg")
        input_path = os.path.join(temp_dir, filename)

        with open(input_path, "wb") as f:
            f.write(await image.read())

        # Explicitly select IMAGE-TO-IMAGE mode
        client.predict(api_name="/on_select_i2i")

        # Generate a fresh seed for every request
        random_seed = random.randint(1, 999999999)

        print("Prompt:", prompt)
        print("Seed:", random_seed)

        # Send uploaded image and prompt to FLUX
        result = client.predict(
            t2i_prompt="",
            i2i_prompt=prompt,
            i2i_image=handle_file(input_path),
            strength=0.65,
            style_preset="None / Ninguno",
            aspect_ratio="Square 1:1 / Cuadrado 1:1",
            steps=4,
            guidance_scale=4.0,
            seed=random_seed,
            api_name="/generate_images"
        )

        # Extract generated image
        if not result or not result[0]:
            raise Exception("FLUX returned no image.")

        gallery = result[0]
        first_item = gallery[0]

        if isinstance(first_item, dict):
            image_data = first_item.get("image")

            if isinstance(image_data, dict):
                edited_image_path = image_data.get("path")
            elif isinstance(image_data, str):
                edited_image_path = image_data
            else:
                edited_image_path = first_item.get("path")

        elif isinstance(first_item, str):
            edited_image_path = first_item

        else:
            raise Exception("Unexpected FLUX response format.")

        if not edited_image_path or not os.path.exists(edited_image_path):
            raise Exception(
                f"Generated image not found: {edited_image_path}"
            )

        # Copy output
        output_path = os.path.join(temp_dir, "edited_image.png")
        shutil.copyfile(edited_image_path, output_path)

        print("Image generated successfully!")

        return FileResponse(
            output_path,
            media_type="image/png",
            filename="hueharmonics-edited.png",
            background=BackgroundTask(
                shutil.rmtree,
                temp_dir,
                ignore_errors=True
            )
        )

    except Exception as e:
        shutil.rmtree(temp_dir, ignore_errors=True)

        print("GENERATION ERROR:", repr(e))

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
