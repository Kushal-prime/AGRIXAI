import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator
import json
import os

# Resolve paths
script_dir = os.path.dirname(os.path.abspath(__file__))
train_dir = os.path.join(script_dir, "dataset", "train")
test_dir = os.path.join(script_dir, "dataset", "test")

# STEP 2 - LOAD DATA
train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=20,
    zoom_range=0.2,
    horizontal_flip=True
)

test_datagen = ImageDataGenerator(rescale=1./255)

train_data = train_datagen.flow_from_directory(
    train_dir,
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical'
)

test_data = test_datagen.flow_from_directory(
    test_dir,
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical'
)

# STEP 3 - LOAD PRETRAINED MODEL
base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(224, 224, 3))

# Freeze base layers
for layer in base_model.layers:
    layer.trainable = False

# STEP 4 - ADD CUSTOM LAYERS
x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dropout(0.3)(x)

predictions = Dense(train_data.num_classes, activation='softmax')(x)

model = Model(inputs=base_model.input, outputs=predictions)

# STEP 5 - COMPILE MODEL
model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

# STEP 6 - TRAIN MODEL
print("Class Indices:", train_data.class_indices)

history = model.fit(
    train_data,
    validation_data=test_data,
    epochs=10,
    steps_per_epoch=train_data.samples // 32,
    validation_steps=test_data.samples // 32
)

# STEP 6.5 - FINE TUNING (Unfreeze model)
for layer in base_model.layers[-30:]:
    layer.trainable = True

model.compile(
    optimizer=tf.keras.optimizers.Adam(1e-5),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

print("Starting fine-tuning...")
model.fit(
    train_data,
    validation_data=test_data,
    epochs=5
)

# STEP 7 - SAVE MODEL
model.save(os.path.join(script_dir, "plant_disease_model.h5"))
print("Model saved")

# STEP 8 - CHECK ACCURACY
loss, accuracy = model.evaluate(test_data)
print(f"Accuracy: {accuracy * 100:.2f}%")

# STEP 9 - SAVE CLASS LABELS
class_indices = train_data.class_indices

with open(os.path.join(script_dir, "class_indices.json"), "w") as f:
    json.dump(class_indices, f)

print("Class labels saved")
