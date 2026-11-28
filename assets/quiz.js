/* Reusable quiz widget.
   Markup: .quiz > .question repeated. Each .question has .options > button[data-correct].
   Optional .feedback with .verdict and optional .quiz-score. */

(function () {
  "use strict";

  document.querySelectorAll(".quiz").forEach(function (quiz) {
    var questions = Array.prototype.slice.call(
      quiz.querySelectorAll(".question")
    );
    var scoreEl = quiz.querySelector(".quiz-score");
    var answered = 0;
    var correctCount = 0;

    questions.forEach(function (question) {
      var buttons = Array.prototype.slice.call(
        question.querySelectorAll(".options button")
      );
      var feedback = question.querySelector(".feedback");
      var verdict = feedback ? feedback.querySelector(".verdict") : null;

      function answer(clicked) {
        if (question.dataset.answered === "true") {
          return;
        }
        question.dataset.answered = "true";
        answered += 1;

        var isCorrect = clicked.dataset.correct === "true";
        if (isCorrect) {
          correctCount += 1;
        }

        buttons.forEach(function (button) {
          button.disabled = true;
          if (button.dataset.correct === "true") {
            button.classList.add("correct");
          }
        });

        if (!isCorrect) {
          clicked.classList.add("wrong");
        }

        if (feedback) {
          if (verdict) {
            verdict.textContent = isCorrect
              ? "Correct. "
              : "Not quite — the correct answer is highlighted. ";
          }
          feedback.hidden = false;
        }

        if (scoreEl) {
          scoreEl.textContent =
            "Answered " +
            answered +
            " of " +
            questions.length +
            " · " +
            correctCount +
            " correct";
        }
      }

      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          answer(button);
        });
      });
    });
  });
})();
