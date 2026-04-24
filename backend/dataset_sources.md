# Plant Disease Dataset Sources

The current AI model is predicting poorly because the images used in `fast_hack_data.py` are literally random colored noise, and `setup_dataset.py` requires a complete dataset folder to function correctly. To train a reliable, high-accuracy AI model, you need a high-quality dataset containing real pictures of plant diseases.

## 1. Top Recommended Source: PlantVillage Dataset (Kaggle)
The standard dataset used by most AI engineers for crop diseases is **PlantVillage**. You can download it directly from Kaggle for free.

**Link**: [Kaggle: New Plant Diseases Dataset (Augmented)](https://www.kaggle.com/datasets/vipoooool/new-plant-diseases-dataset)
*   **What it has**: Real high-quality images of Tomato (Early Blight, Late Blight, Healthy) and Potato (Early Blight, Late Blight, Healthy), along with many other crops.
*   **How you use it**: Click the downloaded zip file, extract its contents into your `backend/dataset/train` and `backend/dataset/test` folders. Remember to make sure the folder names perfectly match what your model expects (e.g., `Tomato___Early_blight`).

## 2. Other Great Sources
*   **Mendeley Data**: A huge repository of raw scientific datasets, very common for agricultural academics. Link: [Mendeley Data: Plant Diseases](https://data.mendeley.com/)
*   **Roboflow Universe**: Roboflow has a massive database of community-labeled datasets that is easy to export. Link: [Roboflow Plant Disease Datasets](https://universe.roboflow.com/search?q=plant%20disease)

### Adding Your Own Data ("Raw Data of Tree")
If you have your own data (like direct image URLs, text info, or your custom tree data in a PDF/CSV/Text form):
1. I have created an empty file for you named `raw_tree_data.txt` directly in your workspace.
2. You can open that file and paste your raw data, links, or text directly into it.
3. If you download a dataset as a ZIP file, extract it straight into the `dataset` folder in your project!
