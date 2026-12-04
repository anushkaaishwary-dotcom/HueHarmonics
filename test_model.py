
from gradio_client import Client, handle_file
import shutil

client = Client("timbrooks/instruct-pix2pix")

prompt = "Give this image how she would look if she existed in real life"

result = client.predict(
    input_image=handle_file("input.jpg"),
    instruction=prompt,
    steps=30,
    randomize_seed="Randomize Seed",
    seed=1371,
    randomize_cfg="Fix CFG",
    text_cfg_scale=7.5,
    image_cfg_scale=1.5,
    api_name="/generate"
)

edited_image_path = result[3]

shutil.copyfile(edited_image_path, "edited_image.png")

print("Image editing completed!")
print("Saved as edited_image.png")
