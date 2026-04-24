import os
import shutil
import random
import sys

# Windows console encoding fix
sys.stdout.reconfigure(encoding='utf-8')

source_dirs = ["dataset/my data sets/plant_village", "temp_plant_village"]
train_dir = "dataset/train"
test_dir = "dataset/test"

split_ratio = 0.8

def clean_old_datasets():
    print("Cleaning old train/test datasets to prevent data mixing...")
    if os.path.exists(train_dir):
        shutil.rmtree(train_dir, ignore_errors=True)
    if os.path.exists(test_dir):
        shutil.rmtree(test_dir, ignore_errors=True)
    os.makedirs(train_dir, exist_ok=True)
    os.makedirs(test_dir, exist_ok=True)

def find_dataset_source():
    for d in source_dirs:
        if os.path.exists(d) and len(os.listdir(d)) > 0:
            # Check if it has actual crop folders instead of just a PASTE txt
            subdirs = [f for f in os.listdir(d) if os.path.isdir(os.path.join(d, f))]
            if len(subdirs) > 0:
                print(f"Found dataset source at: {d}")
                return d
    return None

def process_datasets():
    base_src = find_dataset_source()
    if not base_src:
        print("Could not find any valid source directories containing plant data.")
        return

    clean_old_datasets()

    print("Scanning for crops and diseases recursively...")
    
    total_images_copied = 0
    classes_found = 0
    all_classes = []
    for crop_name in os.listdir(base_src):
        crop_path = os.path.join(base_src, crop_name)
        if not os.path.isdir(crop_path):
            continue
        for disease_name in os.listdir(crop_path):
            disease_path = os.path.join(crop_path, disease_name)
            if os.path.isdir(disease_path):
                all_classes.append((crop_name, disease_name))

    import random
    random.shuffle(all_classes)
    selected_classes = all_classes[:5]
    print(f"Randomly selected 5 classes for quick training: {selected_classes}")

    for crop_name, disease_name in selected_classes:
        crop_path = os.path.join(base_src, crop_name)
        disease_path = os.path.join(crop_path, disease_name)
        
        clean_crop = crop_name.title().replace("s", "") if crop_name.endswith("s") else crop_name.title()
        class_name = f"{clean_crop}___{disease_name}"
        if os.path.isdir(os.path.join(disease_path, "images")):
            disease_path = os.path.join(disease_path, "images")
        
        valid_extensions = ('.jpg', '.jpeg', '.png', '.JPG', '.JPEG', '.PNG')
        images = [f for f in os.listdir(disease_path) if f.endswith(valid_extensions)]
        
        if len(images) == 0:
            continue

        classes_found += 1
        random.shuffle(images)

        split_index = int(len(images) * split_ratio)
        train_images = images[:split_index]
        test_images = images[split_index:]

        target_train_path = os.path.join(train_dir, class_name)
        target_test_path = os.path.join(test_dir, class_name)

        os.makedirs(target_train_path, exist_ok=True)
        os.makedirs(target_test_path, exist_ok=True)

        print(f"Processing Class: {class_name} | {len(images)} images total (Train: {len(train_images)}, Test: {len(test_images)})")

        for img in train_images:
            shutil.copy(os.path.join(disease_path, img), os.path.join(target_train_path, img))
            total_images_copied += 1

        for img in test_images:
            shutil.copy(os.path.join(disease_path, img), os.path.join(target_test_path, img))
            total_images_copied += 1

    print(f"Dataset extraction completely finished! Found {classes_found} dynamic classes. Copied {total_images_copied} total images safely into train/test splits.")

if __name__ == "__main__":
    process_datasets()
