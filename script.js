const canvasContainer = document.querySelector('.canvas-container');
const addRectangleBtn = document.getElementById('add-rectangle');
const addCircleBtn = document.getElementById('add-circle');
const clearCanvasBtn = document.getElementById('clear-canvas');


let sidebarVisible = true;
let elements = JSON.parse(localStorage.getItem('elements')) || [];
let selectedElementId = null;


loadElements();
addRectangleBtn.addEventListener('click', () => {
    const id = Date.now();
    const obj = {
        id: id,
        type: 'rectangle',
        size: { width: "100px", height: "60px" },
        position: {
            top: null,
            left: null
        },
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
    moveShape(e, shape);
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
    canvasContainer.innerHTML = '';
    elements.forEach((obj) => {
        const rectangle = document.createElement('div');
        rectangle.classList.add('shape', obj.type);
        rectangle.setAttribute("data-id", obj.id);
        rectangle.style.width = obj.size.width;
        rectangle.style.height = obj.size.height;
        rectangle.style.top = obj.position.top+"px";
        rectangle.style.left = obj.position.left+"px";
        canvasContainer.appendChild(rectangle);
    })
}

function moveShape(e, shape) {
    e.preventDefault();
    let shiftX = e.clientX - shape.getBoundingClientRect().left;
    let shiftY = e.clientY - shape.getBoundingClientRect().top;
    const id = Number(shape.dataset.id);
    const shapeObj = elements.find(obj => obj.id === id);
    function onMouseMove(event) {
        const left = event.clientX - shiftX;
        const top = event.clientY - shiftY;
        shapeObj.position.top = top;
        shapeObj.position.left = left;
        localStorage.setItem('elements', JSON.stringify(elements));
        shape.style.left = shapeObj.position.left + "px";
        shape.style.top = shapeObj.position.top + "px";

    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', function onMouseUp() {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    });
}

