
        const video = document.querySelector('video');
        const takePhotoButton = document.getElementById('takePhoto');
        const switchCameraButton = document.getElementById('switchCamera');
        const photoSpace = document.getElementById('photoSpace');
        const cameraLoading = document.getElementById('cameraLoading');
        
        let stream = null;
        let currentFacingMode = 'environment'; // Par défaut, caméra arrière sur mobile
        let availableCameras = [];
        let currentCameraIndex = 0;

        // Fonction pour obtenir les caméras disponibles
        async function getCameras() {
            try {
                const devices = await navigator.mediaDevices.enumerateDevices();
                return devices.filter(device => device.kind === 'videoinput');
            } catch (err) {
                console.error("Erreur lors de l'énumération des caméras: ", err);
                return [];
            }
        }

        // Fonction pour déterminer le mode de caméra par défaut
        function getDefaultFacingMode() {
            // Sur mobile, priorité à la caméra arrière
            if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
                return 'environment';
            }
            // Sur desktop, utiliser la caméra par défaut
            return 'user';
        }

        // Fonction pour arrêter le flux vidéo actuel
        function stopVideoStream() {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        }

        // Fonction pour demander l'accès à la caméra
        async function initCamera(facingMode = null) {
            try {
                cameraLoading.style.display = 'flex';
                takePhotoButton.disabled = true;
                switchCameraButton.disabled = true;
                
                // Arrêter le flux précédent s'il existe
                stopVideoStream();
                
                // Obtenir les caméras disponibles
                availableCameras = await getCameras();
                
                // Déterminer le mode de caméra à utiliser
                if (facingMode) {
                    currentFacingMode = facingMode;
                } else if (availableCameras.length > 0) {
                    // Si on a plusieurs caméras, utiliser la logique de sélection
                    currentCameraIndex = 0;
                } else {
                    currentFacingMode = getDefaultFacingMode();
                }
                
                // Configuration pour la caméra
                const constraints = {
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    },
                    audio: false
                };
                
                // Si on a détecté des caméras spécifiques
                if (availableCameras.length > 0) {
                    constraints.video.deviceId = { exact: availableCameras[currentCameraIndex].deviceId };
                } else {
                    // Fallback sur facingMode si pas de détection de caméra
                    constraints.video.facingMode = { ideal: currentFacingMode };
                }
                
                // Demander l'accès à la caméra
                stream = await navigator.mediaDevices.getUserMedia(constraints);
                
                // Connecter le flux vidéo à l'élément vidéo
                video.srcObject = stream;
                
                // Masquer l'indicateur de chargement
                cameraLoading.style.display = 'none';
                takePhotoButton.disabled = false;
                
                // Activer le bouton de changement de caméra seulement si plusieurs caméras disponibles
                if (availableCameras.length > 1) {
                    switchCameraButton.disabled = false;
                }
                
            } catch (err) {
                console.error("Erreur d'accès à la caméra: ", err);
                cameraLoading.style.display = 'none';
                
                // Afficher un message d'erreur
                const errorMessage = document.createElement('div');
                errorMessage.className = 'error-message';
                errorMessage.innerHTML = `
                    <strong>Erreur d'accès à la caméra</strong>
                    <p>Veuillez vérifier que vous avez autorisé l'accès à votre caméra et réessayer.</p>
                    <p>Détails: ${err.message}</p>
                `;
                
                const cameraSection = document.querySelector('.camera-section');
                cameraSection.insertBefore(errorMessage, cameraSection.firstChild);
                
                // Désactiver les boutons
                takePhotoButton.disabled = true;
                switchCameraButton.disabled = true;
            }
        }

        // Fonction pour changer de caméra
        async function switchCamera() {
            if (availableCameras.length <= 1) return;
            
            // Passer à la caméra suivante
            currentCameraIndex = (currentCameraIndex + 1) % availableCameras.length;
            
            // Reinitialiser avec la nouvelle caméra
            await initCamera();
        }

        // Fonction pour supprimer une photo
        function deletePhoto(photoItem) {
            photoItem.remove();
            
            // Si plus de photos, afficher l'état vide
            if (photoSpace.children.length === 0) {
                const emptyState = document.createElement('div');
                emptyState.className = 'empty-state';
                emptyState.innerHTML = `
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4 4H7L9 2H15L17 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" fill="rgba(255,255,255,0.5)"/>
                        <path d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z" fill="rgba(255,255,255,0.5)"/>
                    </svg>
                    <p>Aucune photo capturée</p>
                `;
                photoSpace.appendChild(emptyState);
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
            
            // Bouton de suppression
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 19C6 20.1 6.9 21 8 21H16C17.1 21 18 20.1 18 19V7H6V19ZM19 4H15.5L14.5 3H9.5L8.5 4H5V6H19V4Z" fill="white"/>
                </svg>
            `;
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deletePhoto(photoItem);
            });
            
            photoItem.appendChild(img);
            photoItem.appendChild(deleteBtn);
            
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

        // Changer de caméra
        switchCameraButton.addEventListener('click', switchCamera);

        // Initialiser la caméra au chargement de la page
        window.addEventListener('DOMContentLoaded', () => {
            initCamera();
        });
        
        // Gérer la réorientation de la caméra
        window.addEventListener('resize', () => {
            // Réajuster la taille de la vidéo si nécessaire
            if (stream) {
                video.style.width = '100%';
                video.style.height = '100%';
            }
        });
