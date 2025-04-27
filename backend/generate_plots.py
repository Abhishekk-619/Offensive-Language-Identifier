import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import pandas as pd
import os

# Set the style for the plots
plt.style.use('default')  # Use default style instead of seaborn-v0_8
sns.set_context("paper", font_scale=1.5)

# Create directory for saving plots if it doesn't exist
plots_dir = os.path.join(os.path.dirname(__file__), 'plots')
os.makedirs(plots_dir, exist_ok=True)

# Model performance data
models = ['SVM', 'Random Forest', 'Naive Bayes']
accuracy = [91.2, 89.7, 85.3]

# Class-specific F1-scores
classes = ['Hate Speech', 'Offensive Language', 'Neutral']
f1_scores = {
    'SVM': [81.9, 93.4, 94.3],
    'Random Forest': [79.1, 91.6, 92.9],
    'Naive Bayes': [78.8, 86.0, 88.9]
}

# Precision and recall for hate speech
precision_hate = [84.3, 82.1, 75.6]
recall_hate = [79.6, 76.4, 82.3]

# Plot 1: Overall Accuracy Comparison
plt.figure(figsize=(10, 6))
bars = plt.bar(models, accuracy, color=['#1f77b4', '#ff7f0e', '#2ca02c'])
plt.ylabel('Accuracy (%)')
plt.title('Overall Accuracy Comparison')
plt.ylim(80, 95)  # Set y-axis limits for better visualization

# Add value labels on top of bars
for bar in bars:
    height = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2., height + 0.5,
             f'{height}%', ha='center', va='bottom')

plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'accuracy_comparison.png'), dpi=300)
plt.savefig(os.path.join(plots_dir, 'accuracy_comparison.pdf'))
plt.close()

# Plot 2: F1-Score Comparison by Class
f1_df = pd.DataFrame({
    'Class': np.repeat(classes, 3),
    'Model': np.tile(models, 3),
    'F1-Score': [score for model in models for score in f1_scores[model]]
})

plt.figure(figsize=(12, 7))
ax = sns.barplot(x='Class', y='F1-Score', hue='Model', data=f1_df)
plt.ylabel('F1-Score (%)')
plt.title('F1-Score Comparison by Class')
plt.ylim(75, 100)  # Set y-axis limits for better visualization

# Add value labels on top of bars
for container in ax.containers:
    ax.bar_label(container, fmt='%.1f%%')

plt.legend(title='Model')
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'f1_score_comparison.png'), dpi=300)
plt.savefig(os.path.join(plots_dir, 'f1_score_comparison.pdf'))
plt.close()

# Plot 3: Precision-Recall Trade-off for Hate Speech Detection
plt.figure(figsize=(10, 8))
for i, model in enumerate(models):
    plt.scatter(recall_hate[i], precision_hate[i], s=200, label=model)
    plt.annotate(model, (recall_hate[i], precision_hate[i]), 
                 xytext=(5, 5), textcoords='offset points')

plt.xlabel('Recall (%)')
plt.ylabel('Precision (%)')
plt.title('Precision-Recall Trade-off for Hate Speech Detection')
plt.xlim(75, 85)
plt.ylim(74, 86)
plt.grid(True)
plt.legend()
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'precision_recall_tradeoff.png'), dpi=300)
plt.savefig(os.path.join(plots_dir, 'precision_recall_tradeoff.pdf'))
plt.close()

print(f"Plots have been saved to {plots_dir}")
print("Generated plots:")
print("1. accuracy_comparison.png/pdf - Bar chart of overall accuracy")
print("2. f1_score_comparison.png/pdf - Grouped bar chart of F1-scores by class")
print("3. precision_recall_tradeoff.png/pdf - Scatter plot of precision-recall trade-off")

# Alternative fix:
# plt.style.use('seaborn')  # Comment out problematic style