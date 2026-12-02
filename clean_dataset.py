from PIL import Image
import os

root="dataset_fracture"

for path,dirs,files in os.walk(root):

    for file in files:

        file_path=os.path.join(path,file)

        try:

            img=Image.open(file_path)

            img.verify()

        except:

            print("Deleting:",file_path)

            os.remove(file_path)