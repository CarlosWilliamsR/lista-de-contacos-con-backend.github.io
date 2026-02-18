import tasksService from "./tasks.js";

// Selectores
const form = document.querySelector('#main-form');
const inputTask = document.querySelector('#task-input');
const formButton = document.querySelector('#main-form-btn');

const tasksList = document.querySelector('#tasks-list');
const taskItemTemplate = document.querySelector('#template-task-item');

let isValidTask = false;

const handleStateInput = (input, isValid) => {
  const helperText = input.nextElementSibling;
  if (!input.value) {
    input.classList.remove('input-invalid');
    input.classList.remove('input-valid');
    helperText.classList.remove('show-helper-text');
  } else if (isValid) {
    input.classList.add('input-valid');
    input.classList.remove('input-invalid');
    helperText.classList.remove('show-helper-text');
  } else {
    input.classList.add('input-invalid');
    input.classList.remove('input-valid');
    helperText.classList.add('show-helper-text');
  }
};

const handleFormBtnState = () => {
  if (isValidTask) {
    formButton.disabled = false;
  } else {
    formButton.disabled = true;
  }
};

const renderTasks = (tasks) => {
  tasksList.innerHTML = '';
  tasks.forEach(task => {
    const li = taskItemTemplate.content.cloneNode(true).children[0];
    li.id = task.id;
    li.dataset.completed = task.isCompleted;

    const liTextInput = li.children[0].children[1];
    const checkBtn = li.children[0].children[0];
    const checkIcon = checkBtn.querySelector('ion-icon');

    liTextInput.setAttribute('value', task.text);
    if (task.isCompleted) {
      li.classList.add('task-completed');
      checkIcon.setAttribute('name', 'checkmark-done');
    } else {
      checkIcon.setAttribute('name', 'checkbox-outline');
    }

    tasksList.append(li);
  });
};

inputTask.addEventListener('input', () => {
  isValidTask = inputTask.value.trim().length > 0;
  handleStateInput(inputTask, isValidTask);
  handleFormBtnState();
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isValidTask) return;
  await tasksService.addTask({
    text: inputTask.value.trim(),
    isCompleted: false
  });

  const tasks = tasksService.getTasks();
  renderTasks(tasks);
});

tasksList.addEventListener('click', async (e) => {
  const deleteBtn = e.target.closest('.delete-btn');
  const editBtn = e.target.closest('.edit-btn');
  const checkBtn = e.target.closest('.check-btn');

  if (deleteBtn) {
    const li = deleteBtn.parentElement.parentElement;
    await tasksService.deleteTask(li.id);
    li.remove();
  }

  if (editBtn) {
    const li = editBtn.parentElement.parentElement;
    const id = li.id;
    const liTextInput = li.children[0].children[1];
    const isEditing = li.dataset.editing === 'true';
    const liEditIcon = li.children[1].children[0].children[0];

    if (isEditing) {
      console.log('Guardando la tarea');
      li.dataset.editing = 'false';
      liTextInput.classList.remove('input-is-editing');
      liTextInput.setAttribute('readonly', '');
      await tasksService.patchTask(id, { text: liTextInput.value });
      liEditIcon.name = liEditIcon.dataset.defaultIcon;
    } else {
      console.log('Empezando a editar la tarea');
      li.dataset.editing = 'true';
      liTextInput.classList.add('input-is-editing');
      liTextInput.removeAttribute('readonly');
      liTextInput.focus();
      liEditIcon.name = 'pencil-outline';
    }
  }

  if (checkBtn) {
    const li = checkBtn.parentElement.parentElement;
    const id = li.id;
    const tasks = tasksService.getTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    await tasksService.patchTask(id, { isCompleted: !task.isCompleted });
    const updatedTasks = tasksService.getTasks();
    renderTasks(updatedTasks);
  }
});

window.onload = async () => {
  await tasksService.getTasksFromServer ();

  const tasks = tasksService.getTasks();
  renderTasks(tasks);
};
