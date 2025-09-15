// Utility to load image into canvas
function loadImage(file, callback) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = () => callback(img);
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// File drag & drop handler
document.querySelectorAll(".drop-zone").forEach(zone => {
  const inputId = zone.dataset.input;
  const input = document.getElementById(inputId);

  zone.addEventListener("click", () => input.click());

  zone.addEventListener("dragover", e => {
    e.preventDefault();
    zone.classList.add("dragover");
  });

  zone.addEventListener("dragleave", () => {
    zone.classList.remove("dragover");
  });

  zone.addEventListener("drop", e => {
    e.preventDefault();
    zone.classList.remove("dragover");
    if (e.dataTransfer.files.length) {
      input.files = e.dataTransfer.files;
    }
  });
});

// PNG to PDF
function convertPngToPdf() {
  const { jsPDF } = window.jspdf;
  const input = document.getElementById('pngToPdfInput').files[0];
  if (!input) return alert("Select a PNG file.");
  loadImage(input, (img) => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210;
    const imgHeight = (img.height * imgWidth) / img.width;
    pdf.addImage(img, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save('converted.pdf');
  });
}

// Resize
function resizeImage() {
  const input = document.getElementById('resizeInput').files[0];
  const width = parseInt(document.getElementById('resizeWidth').value);
  const height = parseInt(document.getElementById('resizeHeight').value);
  if (!input || !width || !height) return alert("Select file & dimensions.");
  loadImage(input, (img) => {
    const canvas = document.getElementById('resizeCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = width; canvas.height = height;
    ctx.drawImage(img, 0, 0, width, height);
    downloadCanvas(canvas, "resized.png");
  });
}

// Reduce Size
function reduceImageSize() {
  const input = document.getElementById('reduceInput').files[0];
  const quality = parseFloat(document.getElementById('imgQuality').value);
  if (!input || isNaN(quality)) return alert("Select file & quality.");
  loadImage(input, (img) => {
    const canvas = document.getElementById('reduceCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width; canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    downloadDataUrl(dataUrl, "reduced.jpg");
  });
}

// PNG → JPG
function convertToJpg() {
  const input = document.getElementById('pngJpgInput').files[0];
  if (!input) return alert("Select PNG file.");
  loadImage(input, (img) => {
    const canvas = document.getElementById('pngJpgCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width; canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 1.0);
    downloadDataUrl(dataUrl, "converted.jpg");
  });
}

// JPG → PNG
function convertToPng() {
  const input = document.getElementById('pngJpgInput').files[0];
  if (!input) return alert("Select JPG file.");
  loadImage(input, (img) => {
    const canvas = document.getElementById('pngJpgCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width; canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const dataUrl = canvas.toDataURL("image/png");
    downloadDataUrl(dataUrl, "converted.png");
  });
}

// Rotate
function rotateImage(angle) {
  const input = document.getElementById('rotateInput').files[0];
  if (!input) return alert("Select image.");
  loadImage(input, (img) => {
    const canvas = document.getElementById('rotateCanvas');
    const ctx = canvas.getContext('2d');
    if (angle % 180 === 0) {
      canvas.width = img.width; canvas.height = img.height;
    } else {
      canvas.width = img.height; canvas.height = img.width;
    }
    ctx.translate(canvas.width/2, canvas.height/2);
    ctx.rotate(angle * Math.PI / 180);
    ctx.drawImage(img, -img.width/2, -img.height/2);
    downloadCanvas(canvas, `rotated_${angle}.png`);
  });
}

// Flip
function flipImage(direction) {
  const input = document.getElementById('rotateInput').files[0];
  if (!input) return alert("Select image.");
  loadImage(input, (img) => {
    const canvas = document.getElementById('rotateCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width; canvas.height = img.height;
    ctx.save();
    if (direction === "horizontal") {
      ctx.scale(-1, 1);
      ctx.drawImage(img, -img.width, 0);
    } else {
      ctx.scale(1, -1);
      ctx.drawImage(img, 0, -img.height);
    }
    ctx.restore();
    downloadCanvas(canvas, `flipped_${direction}.png`);
  });
}

// Grayscale
function applyGrayscale() {
  const input = document.getElementById('grayInput').files[0];
  if (!input) return alert("Select image.");
  loadImage(input, (img) => {
    const canvas = document.getElementById('grayCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width; canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < imageData.data.length; i += 4) {
      let avg = (imageData.data[i] + imageData.data[i+1] + imageData.data[i+2]) / 3;
      imageData.data[i] = avg;
      imageData.data[i+1] = avg;
      imageData.data[i+2] = avg;
    }
    ctx.putImageData(imageData, 0, 0);
    downloadCanvas(canvas, "grayscale.png");
  });
}

// Crop
function cropImage() {
  const input = document.getElementById('cropInput').files[0];
  const x = parseInt(document.getElementById('cropX').value);
  const y = parseInt(document.getElementById('cropY').value);
  const w = parseInt(document.getElementById('cropW').value);
  const h = parseInt(document.getElementById('cropH').value);
  if (!input) return alert("Select image.");
  loadImage(input, (img) => {
    const canvas = document.getElementById('cropCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = w; canvas.height = h;
    ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
    downloadCanvas(canvas, "cropped.png");
  });
}

// Helpers
function downloadCanvas(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL();
  link.click();
}
function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}
