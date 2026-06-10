// VitalLink Technical Diagram Workspace Routing & Zoom Engine

// 1. Initialize Mermaid
mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    flowchart: { htmlLabels: true, curve: 'basis' }
});

const viewConfig = {
    'view-triangle': { title: 'Triangular Interaction Model' },
    'view-robot': { title: 'System Overview (Perception -> Brain)' },
    'view-shehroz': { title: 'Computer Vision Module Overview' },
    'view-muhtashim': { title: 'NLP Dialogue Pipeline Overview' },
    'view-rayan': { title: 'MCP AI Brain Overview' },
    'view-shehroz-detail': { title: 'Detailed Computer Vision Node' },
    'view-muhtashim-detail': { title: 'Detailed Speech/ASR Flow' },
    'view-rayan-detail': { title: 'Detailed Model Context Protocol Schema' }
};

let activeViewId = 'view-triangle';
let panZoomInstances = {};

function navigateToView(viewId) {
    // Hide active frames and clear highlight classes
    document.querySelectorAll('.view-frame').forEach(frame => frame.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    // Render active target view & tab
    const targetFrame = document.getElementById(viewId);
    const targetTab = document.getElementById(`tab-${viewId}`);
    if (!targetFrame || !targetTab) return;

    targetFrame.classList.add('active');
    targetTab.classList.add('active');

    // Update Breadcrumbs and Titles
    const config = viewConfig[viewId];
    const breadcrumbEl = document.getElementById('breadCrumb');
    const viewportTitleEl = document.getElementById('viewportTitle');
    
    if (breadcrumbEl) breadcrumbEl.innerHTML = `<i class="fa-solid fa-location-dot"></i> Model: ${config.title}`;
    if (viewportTitleEl) viewportTitleEl.innerHTML = `<i class="fa-solid fa-circle-nodes"></i> ${config.title}`;

    // Compile SVG if Mermaid has not processed it yet
    const mermaidDiv = targetFrame.querySelector('.mermaid');
    if (mermaidDiv) {
        if (!mermaidDiv.getAttribute('data-processed')) {
            mermaid.init(undefined, mermaidDiv);
        }
        
        // Setup Pan-Zoom behaviors
        initPanZoom(viewId);
    }

    activeViewId = viewId;
}

function initPanZoom(viewId) {
    // Purge old instance if active to avoid garbage leaks
    if (panZoomInstances[viewId]) {
        panZoomInstances[viewId].destroy();
        delete panZoomInstances[viewId];
    }

    // Set height/width properties and load zoom library
    setTimeout(() => {
        const svg = document.querySelector(`#${viewId} svg`);
        if (svg) {
            svg.removeAttribute('width');
            svg.removeAttribute('height');
            svg.style.width = '100%';
            svg.style.height = '100%';

            const pz = svgPanZoom(svg, {
                zoomEnabled: true,
                controlIconsEnabled: false,
                fit: true,
                center: true,
                minZoom: 0.1,
                maxZoom: 15
            });
            
            panZoomInstances[viewId] = pz;
        }
    }, 150);
}

// Global SVG Zoom Actions
function zoomInSvg() {
    if (panZoomInstances[activeViewId]) panZoomInstances[activeViewId].zoomIn();
}
function zoomOutSvg() {
    if (panZoomInstances[activeViewId]) panZoomInstances[activeViewId].zoomOut();
}
function resetZoomSvg() {
    if (panZoomInstances[activeViewId]) {
        panZoomInstances[activeViewId].resetZoom();
        panZoomInstances[activeViewId].center();
        panZoomInstances[activeViewId].fit();
    }
}
