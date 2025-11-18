
        const video = document.querySelector('video');
        const takePhotoButton = document.getElementById('takePhoto');
        const photoSpace = document.getElementById('photoSpace');
        let stream = null;

        // Fonction pour demander l'accès à la caméra
        async function initCamera() {
            try {
                // Demander l'accès à la caméra
                stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { 
                        facingMode: 'environment' 
                    }, 
                    audio: false 
                });
                
                // Connecter le flux vidéo à l'élément vidéo
                video.srcObject = stream;
                
                // Masquer le message d'autorisation s'il existe
                const permissionRequest = document.querySelector('.permission-request');
                if (permissionRequest) {
                    permissionRequest.style.display = 'none';
                }
                
            } catch (err) {
                console.error("Erreur d'accès à la caméra: ", err);
                
                // Afficher un message d'erreur
                const errorMessage = document.createElement('div');
                errorMessage.className = 'error-message';
                errorMessage.innerHTML = `
                    <strong>Erreur d'accès à la caméra</strong>
                    <p>Veuillez vérifier que vous avez autorisé l'accès à votre caméra et réessayer.</p>
                `;
                
                const cameraSection = document.querySelector('.camera-section');
                cameraSection.insertBefore(errorMessage, cameraSection.firstChild);
                
                // Désactiver le bouton de prise de photo
                takePhotoButton.disabled = true;
                takePhotoButton.innerHTML = 'Caméra non disponible';
                takePhotoButton.style.opacity = '0.6';
            }
        }

        // Prendre une photo
        takePhotoButton.addEventListener('click', () => {
            // Créer un canvas pour capturer la photo
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            
            // Dessiner l'image vidéo sur le canvas
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            // Convertir le canvas en image et l'afficher
            const img = document.createElement('img');
            img.src = canvas.toDataURL('image/png');
            
            // Créer un conteneur pour la photo
            const photoItem = document.createElement('div');
            photoItem.className = 'photo-item';
            photoItem.appendChild(img);
            
            // Supprimer l'état vide s'il existe
            const emptyState = photoSpace.querySelector('.empty-state');
            if (emptyState) {
                emptyState.remove();
            }
            
            // Ajouter la nouvelle photo
            photoSpace.appendChild(photoItem);
            
            // Animation de capture
            takePhotoButton.style.transform = 'scale(0.95)';
            setTimeout(() => {
                takePhotoButton.style.transform = 'scale(1)';
            }, 150);
            
            // Effet de flash
            const flash = document.createElement('div');
            flash.style.position = 'fixed';
            flash.style.top = '0';
            flash.style.left = '0';
            flash.style.width = '100%';
            flash.style.height = '100%';
            flash.style.backgroundColor = 'white';
            flash.style.opacity = '0';
            flash.style.zIndex = '1000';
            flash.style.pointerEvents = 'none';
            document.body.appendChild(flash);
            
            // Animation de flash
            let opacity = 0;
            const flashInterval = setInterval(() => {
                opacity += 0.1;
                flash.style.opacity = opacity;
                
                if (opacity >= 0.8) {
                    clearInterval(flashInterval);
                    
                    const fadeInterval = setInterval(() => {
                        opacity -= 0.1;
                        flash.style.opacity = opacity;
                        
                        if (opacity <= 0) {
                            clearInterval(fadeInterval);
                            document.body.removeChild(flash);
                        }
                    }, 30);
                }
            }, 20);
        });

        // Initialiser la caméra au chargement de la page
        window.addEventListener('DOMContentLoaded', initCamera);
        
        // Gérer la réorientation de la caméra
        window.addEventListener('resize', () => {
            // Réajuster la taille de la vidéo si nécessaire
            if (stream) {
                video.style.width = '100%';
                video.style.height = 'auto';
            }
        });
