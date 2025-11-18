// activate camera on mobile and pc and take photo on button click and display it in a div

const video = document.querySelector('video');
const takePhotoButton = document.getElementById('takePhoto');
const photoSpace = document.getElementById('photoSpace');

// Access the device camera and stream to video element
navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
        video.srcObject = stream;
    })
    .catch(err => {
        console.error("Error accessing camera: ", err);
    });

// Take photo on button click
takePhotoButton.addEventListener('click', () => {
    // Create a canvas to capture the photo
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert canvas to image and display it
    const img = document.createElement('img');
    img.src = canvas.toDataURL('image/png');
    photoSpace.innerHTML = ''; // Clear previous photo
    photoSpace.appendChild(img);
});

