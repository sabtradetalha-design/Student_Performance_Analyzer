# Student Performance Analyzer

A beginner-friendly frontend project for the Kaggle **Students Performance in Exams** dataset.

## Important: add your trained model

The included `model.json` is only a placeholder so the project can explain a missing/untrained model gracefully. It is **not** your trained model and will not make predictions.

1. Finish the model export cell in Google Colab.
2. Download the real `model.json`.
3. Copy that downloaded file into this project folder.
4. Replace the placeholder `model.json`.
5. Refresh the application in your browser.

The exported JSON must come from the same Colab training process that created the `OneHotEncoder` and `DecisionTreeClassifier`.

## Project files

```text
Student_Performance_Analyzer/
├── index.html
├── style.css
├── script.js
├── model.json
└── README.md
```

## Run in VS Code

1. Extract the ZIP file.
2. Open VS Code.
3. Select **File > Open Folder**.
4. Select the extracted `Student_Performance_Analyzer` folder.
5. Install the **Live Server** extension if it is not already installed.
6. Right-click `index.html` and select **Open with Live Server**.
7. The app opens in your browser.

You can also run a local server using Python from the project folder:

```bash
py -m http.server 8000
```

Then open `http://localhost:8000`.

Do not open `index.html` by double-clicking it. Browsers commonly block `fetch()` when a page is opened directly from the file system.

## Features

- Responsive dashboard
- Dataset overview and subject average chart
- Student input form with the five training features
- JavaScript Decision Tree interpreter
- Class probability display
- Input/model validation and helpful errors
- No model training in the browser

## Model and target definition

The project target is calculated from the mean of math, reading and writing scores:

- Low: average below 60
- Medium: average from 60 to below 80
- High: average 80 or above

The predictor uses gender, race/ethnicity, parental level of education, lunch and test preparation course. Exam scores are intentionally excluded from predictor inputs.

The model probabilities are the Decision Tree leaf class proportions. They are not a guarantee of a student's future performance. The model may have limited predictive power because the five input features do not contain actual exam results.

## Technologies

- Python, Pandas and Scikit-learn in Google Colab for training
- JSON for model export
- HTML, CSS and JavaScript for the frontend
- Git and GitHub for version control and publishing

## Screenshots

Add screenshots of your dashboard and prediction result here after completing the project.

## GitHub Pages

This is a static frontend and can be hosted on GitHub Pages. Ensure the real `model.json` is committed to the repository before publishing. Anyone who can access the public site can also download that JSON model file.

## Privacy

Do not add private student records, credentials, API keys or personal information to this repository.
