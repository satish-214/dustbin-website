        // --- 1. UI Animations (Scroll Reveal & Navbar) ---
        function reveal() {
            var reveals = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
            for (var i = 0; i < reveals.length; i++) {
                var windowHeight = window.innerHeight;
                var elementTop = reveals[i].getBoundingClientRect().top;
                var elementVisible = 100;
                if (elementTop < windowHeight - elementVisible) {
                    reveals[i].classList.add("active");
                } else {
                    reveals[i].classList.remove("active");
                }
            }
        }
        window.addEventListener("scroll", reveal);
        reveal(); // Trigger on load

        window.addEventListener('scroll', () => {
            const nav = document.getElementById('navbar');
            if(window.scrollY > 50) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        });

        // --- 2. Impact Data Section ---
        // Animation removed in favor of static data layout.

        // --- 3. Request Bin Modal Logic ---
        function openRequestModal() {
            document.getElementById('requestModal').classList.add('active');
            document.body.style.overflow = 'hidden'; // prevent background scroll
        }

        function closeRequestModal() {
            document.getElementById('requestModal').classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        function submitConcern(e) {
            e.preventDefault();
            const btn = document.getElementById('submitBtnText');
            btn.innerHTML = 'Submitting... <svg style="display:inline; animation:spin 1s linear infinite" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>';
            
            // Simulate API call
            setTimeout(() => {
                btn.innerText = 'Request Submitted!';
                btn.style.background = 'var(--secondary)';
                document.getElementById('requestForm').reset();
                
                setTimeout(() => { 
                    closeRequestModal();
                    setTimeout(() => { 
                        btn.innerText = 'Submit Request'; 
                        btn.style.background = 'var(--primary)';
                    }, 300);
                }, 1500);
            }, 1000);
        }
        
        // Expose to window
        window.openRequestModal = openRequestModal;
        window.closeRequestModal = closeRequestModal;
        window.submitConcern = submitConcern;

        // Close modal on outside click
        document.getElementById('requestModal').addEventListener('click', function(e) {
            if (e.target === this) closeRequestModal();
        });

        // --- 3.0. Edit Profile Modal Logic ---
        function openEditProfileModal() {
            document.getElementById('editProfileModal').classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Set current values
            document.getElementById('editName').value = document.getElementById('profileNameDisplay').innerText;
            const partText = document.getElementById('profilePartDisplay').innerText;
            const vehicleText = document.getElementById('profileVehicleDisplay').innerText;
            
            const partSelect = document.getElementById('editPartType');
            Array.from(partSelect.options).forEach(opt => {
                if(partText.includes(opt.text.split(' (')[0])) opt.selected = true;
            });
            
            const vehicleSelect = document.getElementById('editVehicle');
            Array.from(vehicleSelect.options).forEach(opt => {
                if(vehicleText.includes(opt.text)) opt.selected = true;
            });
            
            toggleEditMembers(partSelect.value);
        }

        function closeEditProfileModal() {
            document.getElementById('editProfileModal').classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        function toggleEditMembers(val) {
            const mg = document.getElementById('editMembersGroup');
            const mc = document.getElementById('editMemberCount');
            if(val !== 'solo') {
                mg.style.display = 'block';
                mc.setAttribute('required', 'true');
            } else {
                mg.style.display = 'none';
                mc.removeAttribute('required');
            }
        }

        function submitEditProfile(e) {
            e.preventDefault();
            const btn = document.getElementById('submitEditProfileBtn');
            btn.innerHTML = 'Saving... <svg style="display:inline; animation:spin 1s linear infinite" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>';
            setTimeout(() => {
                btn.innerText = 'Saved!';
                btn.style.background = 'var(--secondary)';
                
                const newName = document.getElementById('editName').value;
                const partSelect = document.getElementById('editPartType');
                let newPart = partSelect.options[partSelect.selectedIndex].text;
                const vehicleSelect = document.getElementById('editVehicle');
                const newVehicle = vehicleSelect.options[vehicleSelect.selectedIndex].text;
                
                if(partSelect.value !== 'solo') {
                   const count = document.getElementById('editMemberCount').value;
                   newPart = partSelect.options[partSelect.selectedIndex].innerHTML.split(' (')[0] + ' (' + count + ')';
                }
                
                document.getElementById('profileNameDisplay').innerText = newName;
                document.getElementById('profilePartDisplay').innerText = newPart;
                document.getElementById('profileVehicleDisplay').innerText = newVehicle;

                try {
                    let currentUser = JSON.parse(localStorage.getItem('ecoBinCurrentUser') || '{}');
                    currentUser.name = newName;
                    localStorage.setItem('ecoBinCurrentUser', JSON.stringify(currentUser));
                    
                    let registeredUsers = JSON.parse(localStorage.getItem('ecoBinUsersData') || '[]');
                    let userIndex = registeredUsers.findIndex(u => u.email === currentUser.email);
                    if (userIndex !== -1) {
                        registeredUsers[userIndex].name = newName;
                        localStorage.setItem('ecoBinUsersData', JSON.stringify(registeredUsers));
                    }
                } catch(e) {}

                setTimeout(() => {
                    closeEditProfileModal();
                    setTimeout(() => {
                        btn.innerText = 'Save Changes';
                        btn.style.background = 'var(--primary)';
                    }, 300);
                }, 1000);
            }, 1000);
        }

        window.openEditProfileModal = openEditProfileModal;
        window.closeEditProfileModal = closeEditProfileModal;
        window.submitEditProfile = submitEditProfile;
        window.toggleEditMembers = toggleEditMembers;

        document.getElementById('editProfileModal').addEventListener('click', function(e) {
            if (e.target === this) closeEditProfileModal();
        });

        // --- 3.1. Join Program Modal Logic ---
        // --- 3.1. Join Program Page Logic ---
        function showPage(pageId) {
            document.getElementById('homeView').style.display = 'none';
            document.getElementById('participateView').style.display = 'none';
            if(document.getElementById('loginView')) document.getElementById('loginView').style.display = 'none';
            if(document.getElementById('profileView')) document.getElementById('profileView').style.display = 'none';
            
            if (pageId === 'profileView') {
                try {
                    const currentUser = JSON.parse(localStorage.getItem('ecoBinCurrentUser'));
                    if (currentUser && currentUser.name) {
                        document.getElementById('profileNameDisplay').innerText = currentUser.name;
                    }
                } catch(e) {}
            }
            
            document.getElementById(pageId).style.display = 'block';
            window.scrollTo({top: 0, behavior: 'smooth'});
        }

        function setNavState(isLoggedIn) {
            if(isLoggedIn) {
                document.getElementById('nav-login').style.display = 'none';
                document.getElementById('nav-participate').style.display = 'none';
                document.getElementById('nav-profile').style.display = 'inline-flex';
                document.getElementById('nav-logout').style.display = 'inline-flex';
            } else {
                document.getElementById('nav-login').style.display = 'inline-flex';
                document.getElementById('nav-participate').style.display = 'inline-flex';
                document.getElementById('nav-profile').style.display = 'none';
                document.getElementById('nav-logout').style.display = 'none';
            }
        }

        function logout() {
            setNavState(false);
            showPage('homeView');
        }

        function toggleMembers(val) {
            const mg = document.getElementById('membersGroup');
            const mc = document.getElementById('memberCount');
            if(val !== 'solo') {
                mg.style.display = 'block';
                mc.setAttribute('required', 'true');
            } else {
                mg.style.display = 'none';
                mc.removeAttribute('required');
            }
        }

        function submitJoinForm(e) {
            e.preventDefault();
            const btn = document.getElementById('submitJoinBtn');
            const emailInput = document.getElementById('joinEmail');
            const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
            
            // Duplicate Check Simulation
            let registeredEmails = JSON.parse(localStorage.getItem('ecoBinUsers') || '[]');
            if(email && registeredEmails.includes(email)) {
                alert('This email is already registered. Please navigate to Login.');
                return;
            }

            const originalText = btn.innerText || 'Complete Registration';
            btn.innerHTML = 'Registering... <svg style="display:inline; animation:spin 1s linear infinite" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>';
            
            setTimeout(() => {
                if(email) {
                    const nameInput = document.getElementById('joinName');
                    const name = nameInput ? nameInput.value.trim() : 'Eco Guardian';
                    const userObj = { email, name };
                    
                    let registeredUsers = JSON.parse(localStorage.getItem('ecoBinUsersData') || '[]');
                    registeredUsers.push(userObj);
                    localStorage.setItem('ecoBinUsersData', JSON.stringify(registeredUsers));

                    registeredEmails.push(email);
                    localStorage.setItem('ecoBinUsers', JSON.stringify(registeredEmails));
                }

                btn.innerText = 'Registration Complete!';
                btn.style.background = 'var(--secondary)';
                document.getElementById('joinForm').reset();
                
                setTimeout(() => { 
                    // Redirect to login after registration
                    showPage('loginView');
                    setTimeout(() => { 
                        btn.innerText = originalText; 
                        btn.style.background = 'var(--primary)';
                    }, 300);
                }, 1500);
            }, 1000);
        }

        function submitLoginForm(e) {
            e.preventDefault();
            const btn = document.getElementById('submitLoginBtn');
            const emailInput = document.getElementById('loginEmail');
            const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
            
            // Existance Check Simulation
            let registeredEmails = JSON.parse(localStorage.getItem('ecoBinUsers') || '[]');
            if(email && !registeredEmails.includes(email) && registeredEmails.length > 0) {
                alert('No account found for this email. Please register first.');
                return;
            }

            const originalText = btn.innerText;
            btn.innerHTML = 'Signing In... <svg style="display:inline; animation:spin 1s linear infinite" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>';
            
            setTimeout(() => {
                if (email) {
                    let registeredUsers = JSON.parse(localStorage.getItem('ecoBinUsersData') || '[]');
                    let userObj = registeredUsers.find(u => u.email === email);
                    if (!userObj) userObj = { email, name: 'Eco Guardian' }; // Fallback
                    localStorage.setItem('ecoBinCurrentUser', JSON.stringify(userObj));
                }

                btn.innerText = 'Success!';
                btn.style.background = 'var(--secondary)';
                document.getElementById('loginForm').reset();
                
                setTimeout(() => { 
                    setNavState(true);
                    showPage('profileView'); // Redirect to profile
                    setTimeout(() => { 
                        btn.innerText = originalText; 
                        btn.style.background = 'var(--primary)';
                    }, 300);
                }, 1000);
            }, 1000);
        }
        function submitRecoverForm(e) {
            e.preventDefault();
            const btn = document.getElementById('submitRecoverBtn');
            const emailInput = document.getElementById('recoverEmail');
            const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
            
            // Check if email is registered
            let registeredEmails = JSON.parse(localStorage.getItem('ecoBinUsers') || '[]');
            if(email && !registeredEmails.includes(email) && registeredEmails.length > 0) {
                alert('No account found for this email. Please make sure the email is registered.');
                return;
            }

            const originalText = btn.innerText;
            btn.innerHTML = 'Updating... <svg style="display:inline; animation:spin 1s linear infinite" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>';
            
            setTimeout(() => {
                btn.innerText = 'Password Updated!';
                btn.style.background = 'var(--secondary)';
                document.getElementById('recoverForm').reset();
                
                setTimeout(() => { 
                    alert('Your password has been reset successfully. Please sign in with your new password.');
                    showPage('loginView');
                    setTimeout(() => { 
                        btn.innerText = originalText; 
                        btn.style.background = 'var(--primary)';
                    }, 300);
                }, 1000);
            }, 1500);
        }

        window.submitRecoverForm = submitRecoverForm;
        window.showPage = showPage;
        window.submitJoinForm = submitJoinForm;
        window.submitLoginForm = submitLoginForm;
        window.toggleMembers = toggleMembers;
        window.logout = logout;

        // Add spinner css dynamically
        const style = document.createElement('style');
        style.innerHTML = '@keyframes spin { 100% { transform: rotate(360deg); } }';
        document.head.appendChild(style);

        // --- 4. Interactive Web App Logic (Map & Data) ---
        let map, userMarker, userPos = { lat: 28.6139, lng: 77.2090 };
        let allBins = [];
        let markersGroup = L.layerGroup();
        let activeFilters = new Set(['organic', 'recyclable', 'general']);

        const binConfig = {
            organic: { name: 'Organic Bin', color: '#10b981' },
            recyclable: { name: 'Recycle Bin', color: '#0ea5e9' },
            general: { name: 'General Bin', color: '#f43f5e' }
        };

        function initApp() {
            // Premium Map Style (Muted/Light for modern web)
            map = L.map('map', {zoomControl: false}).setView([userPos.lat, userPos.lng], 14);
            L.control.zoom({ position: 'bottomright' }).addTo(map);
            L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; CARTO', maxZoom: 19
            }).addTo(map);
            markersGroup.addTo(map);

            startTracking();
        }

        function startTracking() {
            const setupFallback = () => {
                console.log("Using default loc");
                if(!userMarker) {
                    userMarker = L.circleMarker([userPos.lat, userPos.lng], {
                        radius: 8, fillColor: "#3b82f6", color: "#fff", weight: 3, opacity: 1, fillOpacity: 1
                    }).addTo(map);
                }
                generateBins();
            };

            if("geolocation" in navigator) {
                navigator.geolocation.getCurrentPosition(pos => {
                    userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    
                    userMarker = L.circleMarker([userPos.lat, userPos.lng], {
                        radius: 8, fillColor: "#3b82f6", color: "#fff", weight: 3, opacity: 1, fillOpacity: 1
                    }).addTo(map);
                    
                    map.setView([userPos.lat, userPos.lng], 14);
                    generateBins();
                }, err => {
                    setupFallback();
                }, {enableHighAccuracy: true});
            } else {
                setupFallback();
            }
        }

        function generateBins() {
            allBins = [];
            const types = Object.keys(binConfig);
            // Increased number of bins to make it look active
            for(let i=0; i<25; i++) {
                // Generate locations within roughly 1.5km radius
                // 0.012 degrees is roughly 1.3km at the equator
                const latOffset = (Math.random() - 0.5) * 0.025;
                const lngOffset = (Math.random() - 0.5) * 0.025;
                const lat = userPos.lat + latOffset;
                const lng = userPos.lng + lngOffset;
                
                const type = types[Math.floor(Math.random() * types.length)];
                
                allBins.push({
                    id: '#' + Math.floor(Math.random() * 9000 + 1000),
                    lat, lng, type, config: binConfig[type],
                    capacity: Math.floor(Math.random() * 100),
                    dist: (map.distance([userPos.lat, userPos.lng], [lat, lng]) / 1000).toFixed(2)
                });
            }
            allBins.sort((a,b) => parseFloat(a.dist) - parseFloat(b.dist));
            renderListAndMap();
        }

        function toggleFilter(element, type) {
            if(activeFilters.has(type)) {
                activeFilters.delete(type);
                element.classList.remove('active');
                element.style.background = 'white';
                element.style.color = '#94a3b8';
                element.style.borderColor = '#e2e8f0';
            } else {
                activeFilters.add(type);
                element.classList.add('active');
                element.style = ''; // reset to css class styling
            }
            renderListAndMap();
        }

        // Expose to window for inline onclick
        window.toggleFilter = toggleFilter; 

        function createIcon(color) {
            const svg = `<svg width="36" height="36" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="1.5"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;
            return L.divIcon({ className: 'custom-icon', html: svg, iconSize: [36,36], iconAnchor:[18,36], popupAnchor:[0,-36] });
        }

        function renderListAndMap() {
            const listContainer = document.getElementById('binList');
            listContainer.innerHTML = '';
            markersGroup.clearLayers();

            const filtered = allBins.filter(b => activeFilters.has(b.type));

            if(filtered.length === 0) {
                listContainer.innerHTML = '<div style="padding:2rem; text-align:center; color:#64748b">No bins found.</div>';
                return;
            }

            filtered.forEach(bin => {
                // Map Marker
                const marker = L.marker([bin.lat, bin.lng], {icon: createIcon(bin.config.color)});
                marker.bindPopup(`
                    <div class="l-title" style="color:${bin.config.color}">${bin.config.name}</div>
                    <div style="font-size:0.85rem; color:#64748b; margin-bottom:5px;">ID: ${bin.id} | ${bin.dist} km</div>
                    <div style="font-weight:600; font-size:0.8rem">Capacity: ${bin.capacity}%</div>
                `);
                markersGroup.addLayer(marker);

                // Setup bar color logic based on capacity
                let capFillColor = bin.config.color;
                if(bin.capacity > 85) capFillColor = '#f43f5e'; // Red if almost full
                else if (bin.capacity > 65) capFillColor = '#f59e0b'; // Orange warning

                // List Item (added cascading animation delay based on index)
                const card = document.createElement('div');
                card.className = 'bin-item';
                card.style.animation = `binReveal 0.4s ease-out forwards`;
                card.style.animationDelay = `${Math.min(filtered.indexOf(bin) * 0.05, 0.5)}s`;
                card.style.opacity = '0';
                
                card.style.borderLeft = `4px solid ${bin.config.color}`;
                card.innerHTML = `
                    <div class="b-header">
                        <div class="b-title">${bin.config.name}</div>
                        <div class="b-dist">${bin.dist} km</div>
                    </div>
                    <div style="font-size:0.85rem; color:var(--text-muted)">ID: ${bin.id}</div>
                    <div class="b-cap-wrapper">
                        <div class="b-cap-text">
                            <span>Live Capacity Sensor</span>
                            <span style="color:${capFillColor}">${bin.capacity}%</span>
                        </div>
                        <div class="b-cap-bar">
                            <div class="b-cap-fill" style="width: 0%; background: ${capFillColor};" data-width="${bin.capacity}%"></div>
                        </div>
                    </div>
                `;

                // Animate progress bar fill after render
                setTimeout(() => {
                    const fill = card.querySelector('.b-cap-fill');
                    fill.style.width = fill.getAttribute('data-width');
                }, 100);

                // Interactions
                card.addEventListener('mouseenter', () => marker.openPopup());
                card.addEventListener('click', () => {
                    map.flyTo([bin.lat, bin.lng], 16, {duration: 0.8});
                    setTimeout(() => marker.openPopup(), 800);
                });

                listContainer.appendChild(card);
            });
            
            // Start truck simulation after bins are rendered
            startTruckSimulation();
        }

        // --- FEATURE 1: DYNAMIC ROUTING MAP (Garbage Truck Simulation) ---
        let truckMarker;
        let routeLine;
        function startTruckSimulation() {
            if (routeLine) map.removeLayer(routeLine);
            if (truckMarker) map.removeLayer(truckMarker);

            // Filter critically full bins for priority collection
            const criticalBins = allBins.filter(b => b.capacity > 85);
            if (criticalBins.length === 0) return;

            // Simple TSP simulation sorting by distance to create a path
            let routeCoords = [[userPos.lat, userPos.lng]];
            criticalBins.forEach(bin => routeCoords.push([bin.lat, bin.lng]));
            
            routeLine = L.polyline(routeCoords, {color: '#8b5cf6', weight: 4, dashArray: '10, 10'}).addTo(map);

            const truckIcon = L.divIcon({
                className: 'custom-icon',
                html: `<div style="font-size: 1.5rem; background: white; border-radius: 50%; padding: 4px; box-shadow: 0 4px 10px rgba(0,0,0,0.2);">🚛</div>`,
                iconSize: [40, 40], iconAnchor: [20, 20]
            });
            
            truckMarker = L.marker([userPos.lat, userPos.lng], {icon: truckIcon}).addTo(map);
            truckMarker.bindPopup("<b>Fleet Truck 4V</b><br>Currently dispatched for priority collection.");
            
            // Animate truck along the path
            let currentPathIdx = 0;
            let progress = 0;
            setInterval(() => {
                if(currentPathIdx >= routeCoords.length - 1) {
                    currentPathIdx = 0; // loop back
                }
                const start = routeCoords[currentPathIdx];
                const end = routeCoords[currentPathIdx + 1];
                
                progress += 0.05; // speed
                if(progress >= 1) {
                    progress = 0;
                    currentPathIdx++;
                } else {
                    const lat = start[0] + (end[0] - start[0]) * progress;
                    const lng = start[1] + (end[1] - start[1]) * progress;
                    truckMarker.setLatLng([lat, lng]);
                }
            }, 200);
        }



        // --- FEATURE 3: LIVE COMMUNITY ACTIVITY FEED ---
        const feedEvents = [
            { msg: '<span>Arjun M.</span> reported a chronically overflowing area near Central Park.', color: '#f59e0b', i: '⚠️' },
            { msg: '<span>Priya D.</span> earned 50 pts for sorting organic waste.', color: '#22c55e', i: '🌱' },
            { msg: 'Truck <b>#7</b> completed Sector 5 cycle. 450kg collected.', color: '#8b5cf6', i: '🚛' },
            { msg: '<span>Sarah K.</span> reached Level 8 Eco Master!', color: '#0ea5e9', i: '🏆' }
        ];

        function addActivity() {
            const feed = document.getElementById('activityFeed');
            if(!feed) return;
            
            // Remove waiting msg
            if(feed.children.length === 1 && feed.children[0].innerText.includes('network')) {
                feed.innerHTML = '';
            }
            
            const event = feedEvents[Math.floor(Math.random() * feedEvents.length)];
            const timeStr = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
            
            const item = document.createElement('div');
            item.className = 'activity-item';
            item.style.borderLeftColor = event.color;
            item.innerHTML = `
                <div style="font-size: 0.75rem; color: #64748b; margin-bottom: 4px; font-weight: 600;">${timeStr}</div>
                <div style="font-size: 0.9rem; color: #0f172a; display: flex; align-items: flex-start; gap: 8px;">
                    <div style="font-size: 1.1rem;">${event.i}</div>
                    <div style="line-height: 1.4;">${event.msg}</div>
                </div>
            `;
            
            feed.insertBefore(item, feed.firstChild);
            
            if(feed.children.length > 5) {
                feed.removeChild(feed.lastChild);
            }
        }
        setInterval(addActivity, 8000);



        // --- FEATURE 5: REAL-TIME ENVIRONMENTAL WIDGET ---
        function updateEnvWidget() {
            const aqiEl = document.getElementById('liveAQI');
            const tempEl = document.getElementById('liveTemp');
            const fleetEl = document.getElementById('fleetStatus');
            if(!aqiEl || !tempEl || !fleetEl) return;
            
            const baseAQI = 42;
            const fluctuationAQI = Math.floor(Math.random() * 10 - 5);
            const liveAQI = baseAQI + fluctuationAQI;
            
            aqiEl.innerText = `${liveAQI} (${liveAQI < 50 ? 'Good' : 'Moderate'})`;
            
            const isRaining = Math.random() > 0.8;
            if (isRaining) {
                tempEl.innerText = `22°C (Rain)`;
                fleetEl.innerText = 'Delayed (Traffic)';
                fleetEl.style.color = '#f59e0b';
            } else {
                tempEl.innerText = `28°C (Clear)`;
                fleetEl.innerText = 'Optimal';
                fleetEl.style.color = '#10b981';
            }
        }
        setInterval(updateEnvWidget, 10000);

        // --- FEATURE 6: CARBON FOOTPRINT CALCULATOR ---
        function calculateOffset() {
            const plastic = parseFloat(document.getElementById('slipPlastic').value);
            const organic = parseFloat(document.getElementById('slipOrganic').value);
            
            document.getElementById('valPlastic').innerText = plastic + ' kg';
            document.getElementById('valOrganic').innerText = organic + ' kg';
            
            // Conversion factors: 1kg plastic = ~1.5kg CO2 saved, 1kg organic = ~0.5kg methane/CO2eq saved
            const offset = (plastic * 1.5) + (organic * 0.5);
            
            document.getElementById('offsetResult').innerText = offset.toFixed(1) + ' kg';
            
            const resultEl = document.getElementById('offsetResult');
            resultEl.style.transform = 'scale(1.1)';
            setTimeout(() => { resultEl.style.transform = 'scale(1)'; }, 200);
        }

        window.calculateOffset = calculateOffset; // Expose for sliders

        window.addEventListener('load', () => {
            initApp();
            updateEnvWidget();
            setTimeout(addActivity, 2000); // Initial fast activity
        });
