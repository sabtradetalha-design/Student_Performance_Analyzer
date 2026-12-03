const MODEL_PATH = "./model.json";

let trainedModel = null;

const statusElement = document.getElementById("modelStatus");
const form = document.getElementById("predictionForm");
const errorMessage = document.getElementById("errorMessage");
const resultEmpty = document.getElementById("resultEmpty");
const resultContent = document.getElementById("resultContent");

function setModelStatus(message, isReady = false) {
  statusElement.innerHTML = `<span class="status-dot ${isReady ? "" : "warning"}"></span><span>${message}</span>`;
}

async function loadModel() {
  try {
    const response = await fetch(MODEL_PATH, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Could not load model.json (HTTP ${response.status}).`);
    }
    const data = await response.json();

    if (data.model_type !== "decision_tree_classifier" ||
        !Array.isArray(data.classes) ||
        !Array.isArray(data.input_features) ||
        !Array.isArray(data.encoded_features) ||
        !data.feature_categories ||
        !data.tree ||
        !data.tree.type) {
      throw new Error("model.json is not a valid exported Decision Tree model. Replace it with the file downloaded from Colab.");
    }

    trainedModel = data;
    setModelStatus("Trained model loaded", true);
  } catch (error) {
    trainedModel = null;
    setModelStatus("Model not ready");
    showError(`${error.message} Make sure model.json is in the same folder as index.html and that you are using a local server.`);
  }
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function buildEncodedInput(inputValues) {
  const encoded = new Array(trainedModel.encoded_features.length).fill(0);

  for (const feature of trainedModel.input_features) {
    const selectedValue = inputValues[feature];
    const expectedValues = trainedModel.feature_categories[feature];

    if (!expectedValues || !expectedValues.includes(selectedValue)) {
      throw new Error(`Invalid value for ${feature}. Please select a listed option.`);
    }

    const encodedName = `${feature}_${selectedValue}`;
    const index = trainedModel.encoded_features.indexOf(encodedName);

    if (index === -1) {
      throw new Error(`The model does not contain the encoded feature: ${encodedName}`);
    }
    encoded[index] = 1;
  }

  return encoded;
}

function evaluateTree(node, encodedInput) {
  if (node.type === "leaf") {
    if (!Array.isArray(node.probabilities) ||
        node.probabilities.length !== trainedModel.classes.length) {
      throw new Error("The model JSON contains invalid leaf probabilities.");
    }
    return node.probabilities;
  }

  if (node.type !== "decision" ||
      !Number.isInteger(node.feature_index) ||
      typeof node.threshold !== "number" ||
      !node.left || !node.right) {
    throw new Error("The model JSON contains an invalid decision node.");
  }

  const value = encodedInput[node.feature_index];
  if (typeof value === "undefined") {
    throw new Error("The model JSON refers to an unknown feature index.");
  }

  return value <= node.threshold
    ? evaluateTree(node.left, encodedInput)
    : evaluateTree(node.right, encodedInput);
}

function renderPrediction(probabilities) {
  const bestIndex = probabilities.indexOf(Math.max(...probabilities));
  const predictedClass = trainedModel.classes[bestIndex];

  resultEmpty.hidden = true;
  resultContent.hidden = false;

  const category = document.getElementById("predictedCategory");
  category.textContent = predictedClass;
  category.style.color = predictedClass === "High" ? "#179b70" :
    predictedClass === "Low" ? "#d17a38" : "#3569d4";

  const list = document.getElementById("probabilityList");
  list.innerHTML = "";

  trainedModel.classes.forEach((className, index) => {
    const percentage = Math.max(0, Math.min(100, probabilities[index] * 100));
    const row = document.createElement("div");
    row.className = "probability-row";

    const label = document.createElement("span");
    label.textContent = className;

    const track = document.createElement("div");
    track.className = "probability-track";
    const fill = document.createElement("div");
    fill.className = "probability-fill";
    fill.style.width = `${percentage}%`;
    track.appendChild(fill);

    const value = document.createElement("b");
    value.textContent = `${percentage.toFixed(1)}%`;

    row.append(label, track, value);
    list.appendChild(row);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  if (!trainedModel) {
    showError("The trained model is not loaded. Replace model.json with the JSON exported from your Google Colab notebook, then refresh this page.");
    return;
  }

  try {
    const formData = new FormData(form);
    const inputValues = {};
    for (const feature of trainedModel.input_features) {
      inputValues[feature] = String(formData.get(feature) || "");
    }

    const encodedInput = buildEncodedInput(inputValues);
    const probabilities = evaluateTree(trainedModel.tree, encodedInput);
    renderPrediction(probabilities);
  } catch (error) {
    showError(error.message);
  }
});

loadModel();
