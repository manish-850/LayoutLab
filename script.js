const canvasContainer = document.querySelector('.canvas-container');
const addRectangleBtn = document.getElementById('add-rectangle');
const addCircleBtn = document.getElementById('add-circle');
const clearCanvasBtn = document.getElementById('clear-canvas');


let sidebarVisible = true;
let elements = JSON.parse(localStorage.getItem('elements')) || [];
let selectedElementId = null;
let mouseType = null;


loadElements();
addRectangleBtn.addEventListener('click', () => {
    const id = Date.now();
    // const index = elements.length
    const pos = getNextPosition(elements.length);
    const obj = {
        id: id,
        type: 'rectangle',
        size: { width: "100px", height: "60px" },
        position: pos,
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
    hoverMouseType(e,shape);
    if (mouseType === 'move') {
        moveShape(e, shape);
    }
    else{
        resizeShape(e, shape);
    }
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


function getNextPosition(length) {
    const canvasRect = canvasContainer.getBoundingClientRect();

    const rectWidth = 100;
    const rectHeight = 60;
    const gap = 20;
    const padding = 20;

    const maxPerRow = Math.floor(
        (canvasRect.width - padding * 2) / (rectWidth + gap)
    );

    const col = length % maxPerRow;
    const row = Math.floor(length / maxPerRow);

    return {
        left: padding + col * (rectWidth + gap),
        top: padding + row * (rectHeight + gap)
    };
}

function hoverMouseType(event){
    const shape = event.target.closest('.shape');
    const edgeSize = 10;
    shape.addEventListener('mousemove',(e)=>{
        const rect = shape.getBoundingClientRect();
        const offsetX = e.clientX - rect.left;
        const offsetY = e.clientY - rect.top;
        if ((offsetX <= edgeSize && offsetX >= 0) && (offsetY <= edgeSize && offsetY >= 0)) mouseType = 'nw-resize';
        else if ((offsetX >= rect.width - edgeSize && offsetX <= rect.width) && (offsetY <= edgeSize && offsetY >= 0)) mouseType = 'ne-resize';
        else if ((offsetX <= edgeSize && offsetX >= 0) && (offsetY >= rect.height - edgeSize && offsetY <= rect.height)) mouseType = 'sw-resize';
        else if ((offsetX >= rect.width - 10 && offsetX <= rect.width) && (offsetY >= rect.height - 10 && offsetY <= rect.height)) mouseType = 'se-resize';
        else if (offsetX > edgeSize && offsetX < rect.width - edgeSize && offsetY > edgeSize && offsetY < rect.height - 10) mouseType = 'move';
        else if (offsetX > edgeSize && offsetX < rect.width - edgeSize && (offsetY <= edgeSize && offsetY >= 0)) mouseType = 'n-resize';
        else if (offsetX > edgeSize && offsetX < rect.width - edgeSize && (offsetY >= rect.height - 10 && offsetY <= rect.height)) mouseType = 's-resize';
        else if ((offsetX <= edgeSize && offsetX >= 0) && offsetY > edgeSize && offsetY < rect.height - edgeSize) mouseType = 'w-resize';
        else if ((offsetX >= rect.width - edgeSize && offsetX <= rect.width) && offsetY > edgeSize && offsetY < rect.height - edgeSize) mouseType = 'e-resize';
        shape.style.cursor = mouseType;
    });
    
}

function resizeShape(e, shape) {
    e.preventDefault();
    const rect = shape.getBoundingClientRect();
    const id = Number(shape.dataset.id);
    const shapeObj = elements.find(obj => obj.id === id);
    if(mouseType === 'e-resize'){
        function onMouseMove(event) {
            const newWidth = event.clientX - rect.left;
            if(newWidth > 20){
                shapeObj.size.width = newWidth + "px";
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.width = shapeObj.size.width;
            }
        };
    }
    else if(mouseType === 's-resize'){
        function onMouseMove(event) {
            const newHeight = event.clientY - rect.top;
            if(newHeight > 20){
                shapeObj.size.height = newHeight + "px";
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height;
            }
        };
    }
    else if(mouseType === 'se-resize'){
        function onMouseMove(event) {
            const newWidth = event.clientX - rect.left;
            const newHeight = event.clientY - rect.top;
            if(newWidth > 20){
                shapeObj.size.width = newWidth + "px";
                shape.style.width = shapeObj.size.width;
            }
            if(newHeight > 20){
                shapeObj.size.height = newHeight + "px";
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height;
            }
        }
    }
    else if(mouseType === 'n-resize'){
        function onMouseMove(event) {
            const newHeight = rect.bottom - event.clientY;
            if(newHeight > 20){
                shapeObj.size.height = newHeight + "px";
                shapeObj.position.top = rect.bottom - newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height;
                shape.style.top = shapeObj.position.top + "px";
            }
        }
    }
    else if(mouseType === 'w-resize'){
        function onMouseMove(event) {
            const newWidth = rect.right - event.clientX;
            if(newWidth > 20){
                shapeObj.size.width = newWidth + "px";
                shapeObj.position.left = rect.right - newWidth;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.width = shapeObj.size.width;
                shape.style.left = shapeObj.position.left + "px";
            }
        }
    }
    else if(mouseType === 'nw-resize'){
        function onMouseMove(event) {
            const newWidth = rect.right - event.clientX;
            const newHeight = rect.bottom - event.clientY;
            if(newWidth > 20){
                shapeObj.size.width = newWidth + "px";
                shapeObj.position.left = rect.right - newWidth;
                shape.style.width = shapeObj.size.width;
                shape.style.left = shapeObj.position.left + "px";
            }
            if (newHeight > 20) {
                shapeObj.size.height = newHeight + "px";
                shapeObj.position.top = rect.bottom - newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height;
                shape.style.top = shapeObj.position.top + "px";
            }
        }
        
    }
    else if(mouseType === 'ne-resize'){
        function onMouseMove(event) {
            const newWidth = event.clientX - rect.left;
            const newHeight = rect.bottom - event.clientY;
            if(newWidth > 20){
                shapeObj.size.width = newWidth + "px";
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.width = shapeObj.size.width;
            }
            if(newHeight > 20){
                shapeObj.size.height = newHeight + "px";
                shapeObj.position.top = rect.bottom - newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height;
                shape.style.top = shapeObj.position.top + "px";
            }
        }
    }
    else if(mouseType === 'sw-resize'){
        function onMouseMove(event) {
            const newWidth = rect.right - event.clientX;
            const newHeight = event.clientY - rect.top;
            if(newWidth > 20){
                shapeObj.size.width = newWidth + "px";
                shapeObj.position.left = rect.right - newWidth;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.width = shapeObj.size.width;
                shape.style.left = shapeObj.position.left + "px";
            }
            if(newHeight > 20){
                shapeObj.size.height = newHeight + "px";
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height;
            }
        }
    }
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', function onMouseUp() {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    });
}
