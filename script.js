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
    const pos = getNextPosition(elements.length);
    const obj = {
        id: id,
        type: 'rectangle',
        size: { width: 100, height: 60 },
        position: pos,
        style: {
            backgroundColor: '#3498db',
        },
        border: {
            width: 0,
            color: '#000000',
            radius: 0,
            style: 'solid'
        },
        zIndex: 1
    };
    elements.push(obj);
    localStorage.setItem('elements', JSON.stringify(elements));
    loadElements();
    showLayers();
});


canvasContainer.addEventListener('mousedown', (e) => {
    const shape = e.target.closest('.shape');

    if (!shape) {
        deselectShape();
        return;
    }
    selectShape(shape.dataset.id);
    hoverMouseType(e);
    if (mouseType === 'move') {
        moveShape(e);
    }
    else {
        resizeShape(e);
    }
    showStylebar();
});

function selectShape(id) {
    if (selectedElementId === id) return;

    deselectShape();
    const stylebar = document.querySelector('.stylebar');
    stylebar.style.display = 'flex';
    selectedElementId = id;
    const el = document.querySelector(`[data-id="${id}"]`);
    el.classList.add('selected-shape');
    const layerItem = document.querySelector(`[data-id="${id}-layer"]`);
    layerItem.style.backgroundColor = '#865f2c';
}


function deselectShape() {
    if (!selectedElementId) return;

    const stylebar = document.querySelector('.stylebar');
    stylebar.style.display = 'none';

    const el = document.querySelector(
        `[data-id="${selectedElementId}"]`
    );
    el.classList.remove('selected-shape');
    const layerItem = document.querySelector(`[data-id="${selectedElementId}-layer"]`);
    layerItem.style.backgroundColor = '#444';
    selectedElementId = null;
}

function loadElements() {
    canvasContainer.innerHTML = '';
    elements.forEach((obj) => {
        const rectangle = document.createElement('div');
        rectangle.classList.add('shape', obj.type);
        rectangle.setAttribute("data-id", obj.id);
        rectangle.style.width = obj.size.width + "px";
        rectangle.style.height = obj.size.height + "px";
        rectangle.style.position = 'absolute';
        rectangle.style.top = obj.position.top + "px";
        rectangle.style.left = obj.position.left + "px";
        rectangle.style.backgroundColor = obj.style.backgroundColor;
        rectangle.style.borderWidth = obj.border.width+"px";
        rectangle.style.borderColor = obj.border.color;
        rectangle.style.borderStyle = 'solid';
        rectangle.style.borderRadius = obj.border.radius + "px";
        canvasContainer.appendChild(rectangle);
    })
    showLayers();
}

function moveShape(e) {
    const shape = document.querySelector(`[data-id="${selectedElementId}"]`);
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

function hoverMouseType(event) {
    const shape = document.querySelector(`[data-id="${selectedElementId}"]`);
    const edgeSize = 10;
    shape.addEventListener('mousemove', (e) => {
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

function resizeShape(e) {
    const shape = document.querySelector(`[data-id="${selectedElementId}"]`);
    e.preventDefault();
    const rect = shape.getBoundingClientRect();
    const id = Number(shape.dataset.id);
    const shapeObj = elements.find(obj => obj.id === id);
    if (mouseType === 'e-resize') {
        function onMouseMove(event) {
            const newWidth = event.clientX - rect.left;
            if (newWidth > 20) {
                shapeObj.size.width = newWidth;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.width = shapeObj.size.width + "px";
            }
        };
    }
    else if (mouseType === 's-resize') {
        function onMouseMove(event) {
            const newHeight = event.clientY - rect.top;
            if (newHeight > 20) {
                shapeObj.size.height = newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height + "px";
            }
        };
    }
    else if (mouseType === 'se-resize') {
        function onMouseMove(event) {
            const newWidth = event.clientX - rect.left;
            const newHeight = event.clientY - rect.top;
            if (newWidth > 20) {
                shapeObj.size.width = newWidth;
                shape.style.width = shapeObj.size.width + "px";
            }
            if (newHeight > 20) {
                shapeObj.size.height = newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height + "px";
            }
        }
    }
    else if (mouseType === 'n-resize') {
        function onMouseMove(event) {
            const newHeight = rect.bottom - event.clientY;
            if (newHeight > 20) {
                shapeObj.size.height = newHeight;
                shapeObj.position.top = rect.bottom - newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height + "px";
                shape.style.top = shapeObj.position.top + "px";
            }
        }
    }
    else if (mouseType === 'w-resize') {
        function onMouseMove(event) {
            const newWidth = rect.right - event.clientX;
            if (newWidth > 20) {
                shapeObj.size.width = newWidth;
                shapeObj.position.left = rect.right - newWidth;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.width = shapeObj.size.width + "px";
                shape.style.left = shapeObj.position.left + "px";
            }
        }
    }
    else if (mouseType === 'nw-resize') {
        function onMouseMove(event) {
            const newWidth = rect.right - event.clientX;
            const newHeight = rect.bottom - event.clientY;
            if (newWidth > 20) {
                shapeObj.size.width = newWidth;
                shapeObj.position.left = rect.right - newWidth;
                shape.style.width = shapeObj.size.width + "px";
                shape.style.left = shapeObj.position.left + "px";
            }
            if (newHeight > 20) {
                shapeObj.size.height = newHeight;
                shapeObj.position.top = rect.bottom - newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height + "px";
                shape.style.top = shapeObj.position.top + "px";
            }
        }

    }
    else if (mouseType === 'ne-resize') {
        function onMouseMove(event) {
            const newWidth = event.clientX - rect.left;
            const newHeight = rect.bottom - event.clientY;
            if (newWidth > 20) {
                shapeObj.size.width = newWidth;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.width = shapeObj.size.width + "px";
            }
            if (newHeight > 20) {
                shapeObj.size.height = newHeight;
                shapeObj.position.top = rect.bottom - newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height + "px";
                shape.style.top = shapeObj.position.top + "px";
            }
        }
    }
    else if (mouseType === 'sw-resize') {
        function onMouseMove(event) {
            const newWidth = rect.right - event.clientX;
            const newHeight = event.clientY - rect.top;
            if (newWidth > 20) {
                shapeObj.size.width = newWidth;
                shapeObj.position.left = rect.right - newWidth;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.width = shapeObj.size.width + "px";
                shape.style.left = shapeObj.position.left + "px";
            }
            if (newHeight > 20) {
                shapeObj.size.height = newHeight;
                localStorage.setItem('elements', JSON.stringify(elements));
                shape.style.height = shapeObj.size.height + "px";
            }
        }
    }
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', function onMouseUp() {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    });
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const sidebarContainer = document.querySelector('.sidebar-container');
    const icon = document.querySelector('#toggleBtn');

    icon.addEventListener("click", () => {
        if (sidebarVisible) {
            icon.title = "Expand Sidebar";
            icon.classList.remove("ri-collapse-vertical-line");
            icon.classList.add("ri-expand-vertical-line");
            sidebarContainer.style.height = "50px";
            sidebarVisible = false;
        }
        else {
            icon.title = "Collapse Sidebar";
            icon.classList.remove("ri-expand-vertical-line");
            icon.classList.add("ri-collapse-vertical-line");
            sidebarContainer.style.height = "100%";
            sidebarVisible = true;
        }
    });


}
toggleSidebar()

function showStylebar() {
    const stylebar = document.querySelector('.stylebar');
    const colorPicker = document.querySelector('.color-picker');
    const colorPickerInput = document.querySelector('#color-picker-input');
    const widthInput = document.querySelector('#width-input');
    const heightInput = document.querySelector('#height-input');
    const borderWidthInput = document.querySelector('#border-width-input');
    const borderRadiusInput = document.querySelector('#border-radius-input');
    const borderColorPicker = document.querySelector('#border-color-picker');
    const borderColorInput = document.querySelector('#border-color-input');
    let shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
    let selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);

    colorPicker.style.backgroundColor = shapeObj.style.backgroundColor;
    widthInput.value = shapeObj.size.width;
    heightInput.value = shapeObj.size.height;
    borderWidthInput.value = shapeObj.border.width;
    borderRadiusInput.value = shapeObj.border.radius;
    borderColorPicker.style.backgroundColor = shapeObj.border.color;


    colorPicker.addEventListener('click', () => {
        shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
        selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);
        colorPickerInput.click();
        colorPickerInput.value = shapeObj.style.backgroundColor;
    })

    colorPickerInput.addEventListener('input', (e) => {
        shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
        selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);
        shapeObj.style.backgroundColor = colorPickerInput.value;
        selectedShape.style.backgroundColor = shapeObj.style.backgroundColor;
        colorPicker.style.backgroundColor = shapeObj.style.backgroundColor;
        localStorage.setItem('elements', JSON.stringify(elements));
    })

    borderColorPicker.addEventListener('click', () => {
        shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
        selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);
        borderColorInput.click();
        borderColorInput.value = shapeObj.border.color;
    })

    borderColorInput.addEventListener('input', () => {
        shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
        selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);
        shapeObj.border.color = borderColorInput.value;
        selectedShape.style.borderColor = shapeObj.border.color;
        borderColorPicker.style.backgroundColor = shapeObj.border.color;
    })
    borderWidthInput.addEventListener('input', () => {
        shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
        selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);
        shapeObj.border.width = borderWidthInput.value;
        selectedShape.style.borderWidth = shapeObj.border.width + "px";
        localStorage.setItem('elements', JSON.stringify(elements));
    });
    borderRadiusInput.addEventListener('input', () => {
        shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
        selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);
        shapeObj.border.radius = borderRadiusInput.value;
        selectedShape.style.borderRadius = shapeObj.border.radius + "px";
        localStorage.setItem('elements', JSON.stringify(elements));
    });
    widthInput.addEventListener('input', () => {
        shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
        selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);
        shapeObj.size.width = widthInput.value;
        selectedShape.style.width = shapeObj.size.width + "px";

    });
    heightInput.addEventListener('input', (e) => {
        shapeObj = elements.find(obj => obj.id === Number(selectedElementId));
        selectedShape = document.querySelector(`[data-id="${selectedElementId}"]`);
        shapeObj.size.height = heightInput.value;
        selectedShape.style.height = shapeObj.size.height + "px";
    });

    localStorage.setItem('elements', JSON.stringify(elements));



}

document.querySelector("#export-canvas-json").addEventListener("click", () => {
    exportData(JSON.stringify(elements),"json");
});
document.querySelector("#export-canvas-html").addEventListener("click", () => {
    exportData(canvasContainer.innerHTML,"html");
});


function exportData(data,dataType) {
    const blob = new Blob([data], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `LayoutLab_data.${dataType}`;
    a.click();

    URL.revokeObjectURL(url);

}

function showLayers(){
    const layersContainer = document.querySelector('.layers-container');
    layersContainer.innerHTML = '';
    elements.forEach((obj)=>{
        const layerItem = document.createElement('div');
        layerItem.classList.add('layer-item');
        layerItem.dataset.id = obj.id+"-layer";
        layerItem.style.cursor = 'pointer';
        layerItem.style.padding = '5px';
        layerItem.style.borderBottom = '1px solid #ccc';
        layerItem.style.color = '#fff';
        layerItem.style.backgroundColor = '#444';
        layerItem.style.marginBottom = '5px';
        layerItem.innerHTML = `<p>${obj.type}</p><i id="delete-shape" data-id=${obj.id+"-delete"} class="ri-close-circle-fill"></i>`;
        layersContainer.appendChild(layerItem);
    });
}

document.querySelectorAll(".layer-item").forEach((item)=>{
    item.addEventListener("click",()=>{
        const id = item.dataset.id.split("-layer")[0];
        selectShape(id);
    })
})


function deleteShape(id){
    elements = elements.filter(obj=>obj.id !== Number(id));
    localStorage.setItem('elements', JSON.stringify(elements));
    loadElements();
    deselectShape();
}

document.querySelectorAll("#delete-shape").forEach((icon)=>{
    icon.addEventListener("click",(e)=>{
        // e.stopPropagation();
        const id = icon.dataset.id.split("-delete")[0];
        deleteShape(id);
    })
});