const projectDialog = document.querySelector("#project-dialog");
const dialogImage = projectDialog.querySelector(".project-dialog-image");
const dialogTitle = projectDialog.querySelector("#project-dialog-title");
const dialogDescription = projectDialog.querySelector("#project-dialog-description");

document.querySelectorAll(".project-button-view").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    const project = button.closest(".project");
    const image = project.querySelector(".project-image");

    dialogImage.src = image.src;
    dialogImage.alt = image.alt;
    dialogTitle.textContent = project.querySelector("h3").textContent;
    dialogDescription.textContent = project.dataset.description;
    projectDialog.showModal();
  });
});

projectDialog.querySelector(".project-dialog-close").addEventListener("click", () => {
  projectDialog.close();
});

projectDialog.addEventListener("click", (event) => {
  if (event.target === projectDialog) {
    projectDialog.close();
  }
});
