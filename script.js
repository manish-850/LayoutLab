const canvasContainer = document.querySelector('.canvas-container');
const addRectangleBtn = document.getElementById('add-rectangle');
const addCircleBtn = document.getElementById('add-circle');
const clearCanvasBtn = document.getElementById('clear-canvas');


let sidebarVisible = true;
let elements = [];
let selectedElementId = null;


loadElements();
addRectangleBtn.addEventListener('click', () => {
    const id = Date.now();
    const obj = {
        id: id,
        type: 'rectangle',
        size: { width: 100, height: 100 },
        style: {
            backgroundColor: '#3498db',
            borderRadius: '0px',
        }
    };
    elements.push(obj);
    localStorage.setItem('elements', JSON.stringify(elements));
    loadElements();
});


canvasContainer.addEventListener('mousedown', (e) => {
    const shape = e.target.closest('.shape');

    if (!shape) {
        deselectShape();
        return;
    }

    selectShape(shape.dataset.id);
});

function selectShape(id) {
    if (selectedElementId === id) return;

    deselectShape();

    selectedElementId = id;
    const el = document.querySelector(`[data-id="${id}"]`);
    el.classList.add('selected-shape');
}


function deselectShape() {
    if (!selectedElementId) return;

    const el = document.querySelector(
        `[data-id="${selectedElementId}"]`
    );
    el.classList.remove('selected-shape');
    selectedElementId = null;
}

function loadElements() {
    const storedElements = JSON.parse(localStorage.getItem('elements')) || [];
    canvasContainer.innerHTML = '';
    storedElements.forEach((obj) => {
        const rectangle = document.createElement('div');
        rectangle.classList.add('shape', obj.type);
        rectangle.setAttribute("data-id", obj.id);
        canvasContainer.appendChild(rectangle);
    })
}
