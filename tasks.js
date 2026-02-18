/**
 * Lista de tareas con base de datos (según PDF).
 * Métodos HTTP: GET (obtener), POST (crear), DELETE (eliminar), PUT (editar completo), PATCH (editar parcial).
 */
const API_URL = 'http://localhost:3000/tareas';

/**
 * @typedef {object} Task
 * @property {string} id - El id de la tarea, que es aleatorio.
 * @property {string} text - El texto de la tarea.
 * @property {boolean} isCompleted - Si la tarea está completada.
 */

/** @type {Task[]} */
let tasks = [];

/**
 * Crea una nueva tarea
 * @param {object} payload
 * @param {string} payload.text - El texto de la tarea.
 * @param {boolean} [payload.isCompleted] - Si está completada (por defecto false).
 */
const addTask = async (payload) => {
    const response = await fetch (API_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
    });
    const newTask = await response.json ();

    tasks = tasks.concat(newTask);
}

/**
 * Obtiene las tareas
 */
const getTasks = () => {
    return tasks;
}

/**
 * Elimina una tarea
 * @param {string} id - El id de la tarea a eliminar.
 */
const deleteTask = async (id) => {
    const url = `${API_URL}/${id} `;
    await fetch(url, { method: 'DELETE' });
    tasks = tasks.filter(task => task.id !== id);
}

/**
 * Edita una tarea (reemplazo completo - PUT)
 * @param {string} id - El id de la tarea a actualizar.
 * @param {object} payload
 * @param {string} [payload.text] - El texto de la tarea.
 * @param {boolean} [payload.isCompleted] - Si está completada.
 */
const updateTask = async (id, payload) => {
    const url = `${API_URL}/${id} `;
    const current = tasks.find(task => task.id === id);
    if (!current) return;
    const body = { ...current, ...payload };
    const response = await fetch (url, {
        method: 'PUT',
        body: JSON.stringify(body)
    });
    const updatedTask = await response.json ();
    tasks = tasks.map(task => task.id === id ? updatedTask : task);
}

/**
 * Actualiza parcialmente una tarea (PATCH - solo los campos enviados)
 * @param {string} id - El id de la tarea.
 * @param {object} payload - Solo los campos a actualizar (text y/o isCompleted).
 */
const patchTask = async (id, payload) => {
    const url = `${API_URL}/${id} `;
    const response = await fetch (url, {
        method: 'PATCH',
        body: JSON.stringify(payload)
    });
    const updatedTask = await response.json ();
    tasks = tasks.map(task => task.id === id ? updatedTask : task);
}

/**
 * Obtiene las tareas desde el servidor (GET)
 */
const getTasksFromServer = async () => {
    const response = await fetch (API_URL);
    const tasksFromServer = await response.json ();

    tasks = tasksFromServer ?? [];
}

const tasksService = {
    addTask,
    getTasks,
    deleteTask,
    getTasksFromServer,
    updateTask,
    patchTask
}

export default tasksService;
