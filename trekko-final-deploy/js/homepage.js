// Homepage JavaScript - Trekko
// Funcionalidades principais da nova homepage

// API Configuration
const API_BASE_URL = 'https://g8h3ilcvjnlq.manus.space/api';

// Authentication state
let currentUser = null;
let accessToken = null;
let refreshToken = null;

// Initialize homepage
document.addEventListener('DOMContentLoaded', function() {
    checkAuthState();
    setupEventListeners();
    loadHomepageData();
});

// Check authentication state
function checkAuthState() {
    const userData = localStorage.getItem('userData');
    
    if (userData && userData !== 'null') {
        try {
            currentUser = JSON.parse(userData);
            updateUIForLoggedInUser();
        } catch (error) {
            console.error('Erro ao carregar dados do usuário:', error);
            localStorage.removeItem('userData');
        }
    }
}

// Update UI for logged in user
function updateUIForLoggedInUser() {
    const navActions = document.querySelector('.nav-actions');
    if (currentUser && navActions) {
        navActions.innerHTML = `
            <div class="user-menu">
                <button class="btn btn-secondary" onclick="toggleUserDropdown()">
                    ${currentUser.name} ▼
                </button>
                <div class="user-dropdown hidden" id="userDropdown">
                    <a href="perfil.html" class="dropdown-item">Meu Perfil</a>
                    <a href="#" class="dropdown-item" onclick="logout()">Sair</a>
                </div>
            </div>
        `;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Header scroll effect
    window.addEventListener('scroll', handleScroll);
    
    // Close dropdowns on outside click
    document.addEventListener('click', function(e) {
        const dropdown = document.getElementById('userDropdown');
        if (dropdown && !e.target.closest('.user-menu')) {
            dropdown.classList.add('hidden');
        }
    });
}

// Handle scroll effects
function handleScroll() {
    const header = document.getElementById('header');
    const searchCompact = document.getElementById('searchCompact');
    
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
        searchCompact.classList.add('visible');
    } else {
        header.classList.remove('scrolled');
        searchCompact.classList.remove('visible');
    }
}

// Load homepage data
function loadHomepageData() {
    loadEstados();
    loadTrilhasPopulares();
    loadGuiasDestaque();
}

// Estados data and functions
const estadosData = [
    { nome: 'São Paulo', sigla: 'SP', trilhas: 45, imagem: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=300&h=150&fit=crop' },
    { nome: 'Rio de Janeiro', sigla: 'RJ', trilhas: 38, imagem: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=300&h=150&fit=crop' },
    { nome: 'Minas Gerais', sigla: 'MG', trilhas: 52, imagem: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=150&fit=crop' },
    { nome: 'Santa Catarina', sigla: 'SC', trilhas: 29, imagem: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=300&h=150&fit=crop' },
    { nome: 'Paraná', sigla: 'PR', trilhas: 31, imagem: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=150&fit=crop' },
    { nome: 'Bahia', sigla: 'BA', trilhas: 24, imagem: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=150&fit=crop' },
    { nome: 'Espírito Santo', sigla: 'ES', trilhas: 18, imagem: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=150&fit=crop' },
    { nome: 'Goiás', sigla: 'GO', trilhas: 22, imagem: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&h=150&fit=crop' }
];

function loadEstados() {
    const grid = document.getElementById('estadosGrid');
    if (!grid) return;
    
    grid.innerHTML = estadosData.map(estado => `
        <div class="estado-card fade-in" onclick="filterByEstado('${estado.sigla}')">
            <img src="${estado.imagem}" alt="${estado.nome}" loading="lazy">
            <div class="estado-card-content">
                <div class="estado-name">${estado.nome}</div>
                <div class="estado-count">${estado.trilhas} trilhas</div>
            </div>
        </div>
    `).join('');
}

// Trilhas populares
async function loadTrilhasPopulares() {
    const container = document.getElementById('trilhasContainer');
    if (!container) return;
    
    // Show skeleton loading
    container.innerHTML = Array(5).fill(0).map(() => `
        <div class="skeleton-card">
            <div class="skeleton skeleton-image"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text short"></div>
            <div class="skeleton skeleton-text medium"></div>
        </div>
    `).join('');

    try {
        // Try to load from API
        const response = await fetch(`${API_BASE_URL}/trails?limit=5`);
        let trilhas = [];
        
        if (response.ok) {
            const data = await response.json();
            trilhas = data.trails || data || [];
        }
        
        // Fallback to static data if API fails
        if (trilhas.length === 0) {
            trilhas = [
                {
                    name: 'Pico da Bandeira',
                    location: 'Alto Caparaó, MG',
                    duration: '6h',
                    difficulty: 'Difícil',
                    elevation_gain: '+1.200m',
                    average_rating: 4.8,
                    total_reviews: 156,
                    price_from: 'R$ 280',
                    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop'
                },
                {
                    name: 'Travessia Petrópolis-Teresópolis',
                    location: 'Serra dos Órgãos, RJ',
                    duration: '3 dias',
                    difficulty: 'Extremo',
                    elevation_gain: '+2.400m',
                    average_rating: 4.9,
                    total_reviews: 89,
                    price_from: 'R$ 650',
                    image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=300&h=200&fit=crop'
                },
                {
                    name: 'Pico das Agulhas Negras',
                    location: 'Itatiaia, RJ/MG',
                    duration: '8h',
                    difficulty: 'Extremo',
                    elevation_gain: '+1.400m',
                    average_rating: 4.7,
                    total_reviews: 203,
                    price_from: 'R$ 320',
                    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop'
                },
                {
                    name: 'Trilha das Sete Praias',
                    location: 'Ubatuba, SP',
                    duration: '4h',
                    difficulty: 'Moderado',
                    elevation_gain: '+300m',
                    average_rating: 4.6,
                    total_reviews: 124,
                    price_from: 'R$ 180',
                    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=200&fit=crop'
                },
                {
                    name: 'Pico do Marins',
                    location: 'Piquete, SP',
                    duration: '5h',
                    difficulty: 'Difícil',
                    elevation_gain: '+800m',
                    average_rating: 4.5,
                    total_reviews: 98,
                    price_from: 'R$ 220',
                    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=300&h=200&fit=crop'
                }
            ];
        }

        // Render trilhas
        setTimeout(() => {
            container.innerHTML = trilhas.slice(0, 5).map(trilha => `
                <div class="trilha-card fade-in" onclick="viewTrilha('${trilha.name}')">
                    <img src="${trilha.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop'}" alt="${trilha.name}" loading="lazy">
                    <div class="trilha-card-content">
                        <h3 class="trilha-title">${trilha.name}</h3>
                        <p class="trilha-location">📍 ${trilha.location || trilha.city + ', ' + trilha.state}</p>
                        <div class="trilha-stats">
                            <span class="trilha-stat">⏱️ ${trilha.duration || trilha.estimated_duration || 'N/A'}</span>
                            <span class="trilha-stat">📊 ${trilha.difficulty || 'Moderado'}</span>
                            <span class="trilha-stat">📈 ${trilha.elevation_gain || 'N/A'}</span>
                        </div>
                        <div class="trilha-rating">
                            <span class="stars">⭐ ${trilha.average_rating || 0.0}</span>
                            <span>(${trilha.total_reviews || 0} avaliações)</span>
                        </div>
                        <div class="trilha-price">${trilha.price_from || 'Sob consulta'}</div>
                        <button class="btn btn-primary" style="width: 100%;">Ver detalhes</button>
                    </div>
                </div>
            `).join('');
        }, 1000);
        
    } catch (error) {
        console.error('Erro ao carregar trilhas:', error);
        // Load fallback data on error
        setTimeout(() => {
            loadTrilhasPopulares();
        }, 1000);
    }
}

// Guias em destaque
async function loadGuiasDestaque() {
    const grid = document.getElementById('guiasGrid');
    if (!grid) return;
    
    try {
        // Try to load from API
        const response = await fetch(`${API_BASE_URL}/guides?limit=4`);
        let guias = [];
        
        if (response.ok) {
            const data = await response.json();
            guias = data.guides || data || [];
        }
        
        // Fallback to static data
        if (guias.length === 0) {
            guias = [
                {
                    name: 'Carlos Silva',
                    location: 'Serra da Mantiqueira, MG',
                    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face',
                    languages: ['Português', 'Inglês'],
                    average_rating: 0.0,
                    total_reviews: 0,
                    cadastur_certified: true
                },
                {
                    name: 'Ana Costa',
                    location: 'Chapada Diamantina, BA',
                    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=80&h=80&fit=crop&crop=face',
                    languages: ['Português', 'Espanhol'],
                    average_rating: 0.0,
                    total_reviews: 0,
                    cadastur_certified: true
                },
                {
                    name: 'Pedro Montanha',
                    location: 'Serra dos Órgãos, RJ',
                    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
                    languages: ['Português', 'Inglês', 'Francês'],
                    average_rating: 0.0,
                    total_reviews: 0,
                    cadastur_certified: true
                },
                {
                    name: 'Lucia Aventura',
                    location: 'Campos do Jordão, SP',
                    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=face',
                    languages: ['Português'],
                    average_rating: 0.0,
                    total_reviews: 0,
                    cadastur_certified: true
                }
            ];
        }

        // Clean data for initial state
        guias = guias.map(guia => ({
            ...guia,
            average_rating: 0.0,
            total_reviews: 0
        }));

        grid.innerHTML = guias.slice(0, 4).map(guia => `
            <div class="guia-card fade-in" onclick="viewGuia('${guia.name}')">
                <img src="${guia.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face'}" alt="${guia.name}" class="guia-avatar">
                <h3 class="guia-name">${guia.name}</h3>
                <p class="guia-location">📍 ${guia.location || guia.city + ', ' + guia.state}</p>
                <div class="guia-badges">
                    ${guia.cadastur_certified ? '<span class="badge cadastur">CADASTUR</span>' : ''}
                    ${(guia.languages || ['Português']).map(idioma => `<span class="badge">${idioma}</span>`).join('')}
                </div>
                <div class="trilha-rating">
                    <span class="stars">⭐ ${guia.average_rating}</span>
                    <span>(${guia.total_reviews} avaliações)</span>
                </div>
                <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Conversar com guia</button>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Erro ao carregar guias:', error);
    }
}

// Search functions
function searchTrilhas() {
    const destino = document.getElementById('destinoInput').value;
    const data = document.getElementById('dataInput').value;
    const pessoas = document.getElementById('pessoasInput').value;
    
    // GA4 event
    gtag('event', 'search_submit', {
        search_term: destino,
        date: data,
        people_count: pessoas
    });
    
    // Redirect to trilhas page with filters
    const params = new URLSearchParams();
    if (destino) params.append('destino', destino);
    if (data) params.append('data', data);
    if (pessoas) params.append('pessoas', pessoas);
    
    window.location.href = `/trilhas.html?${params.toString()}`;
}

function performSearch() {
    const term = document.getElementById('searchCompactInput').value;
    gtag('event', 'search_submit', { search_term: term });
    window.location.href = `/trilhas.html?q=${encodeURIComponent(term)}`;
}

function filterByEstado(sigla) {
    gtag('event', 'filter_apply', { filter_type: 'estado', filter_value: sigla });
    window.location.href = `/trilhas.html?estado=${sigla}`;
}

function viewTrilha(nome) {
    gtag('event', 'trail_card_click', { trail_name: nome });
    window.location.href = `/trilha.html?nome=${encodeURIComponent(nome)}`;
}

function viewGuia(nome) {
    gtag('event', 'guide_contact_click', { guide_name: nome });
    window.location.href = `/guia.html?nome=${encodeURIComponent(nome)}`;
}

// Newsletter
function submitNewsletter(event) {
    event.preventDefault();
    const nome = document.getElementById('newsletterNome').value;
    const email = document.getElementById('newsletterEmail').value;
    
    gtag('event', 'lead_submit', {
        method: 'newsletter',
        name: nome,
        email: email
    });
    
    // Show success message
    alert('Obrigado! Você receberá nossas melhores trilhas em breve.');
    event.target.reset();
}

// Modal functions
function openModal(type) {
    gtag('event', 'modal_open', { modal_type: type });
    
    if (type === 'login') {
        showLoginModal();
    } else if (type === 'cadastro') {
        showRegisterModal();
    } else if (type === 'guia') {
        showGuideModal();
    }
}

function showLoginModal() {
    // Create and show login modal
    const modal = createModal('login', 'Entrar na Trekko', `
        <form id="loginForm" onsubmit="handleLogin(event)">
            <div class="form-group">
                <label for="loginEmail">Email</label>
                <input type="email" id="loginEmail" required>
            </div>
            <div class="form-group">
                <label for="loginPassword">Senha</label>
                <input type="password" id="loginPassword" required>
            </div>
            <button type="submit" class="btn btn-primary full-width">Entrar</button>
        </form>
        <p class="text-center mt-4">
            Não tem conta? <a href="#" onclick="closeModal('login'); openModal('cadastro');">Cadastre-se</a>
        </p>
    `);
    document.body.appendChild(modal);
}

function showRegisterModal() {
    // Create and show register modal
    const modal = createModal('cadastro', 'Cadastrar na Trekko', `
        <form id="registerForm" onsubmit="handleRegister(event)">
            <div class="form-group">
                <label for="registerName">Nome Completo</label>
                <input type="text" id="registerName" required>
            </div>
            <div class="form-group">
                <label for="registerEmail">Email</label>
                <input type="email" id="registerEmail" required>
            </div>
            <div class="form-group">
                <label for="registerPassword">Senha</label>
                <input type="password" id="registerPassword" required>
            </div>
            <div class="form-group">
                <label for="registerUserType">Tipo de Usuário</label>
                <select id="registerUserType" required>
                    <option value="">Selecione...</option>
                    <option value="trekker">🥾 Trekker (Usuário)</option>
                    <option value="guia">🧭 Guia Profissional</option>
                </select>
            </div>
            <button type="submit" class="btn btn-primary full-width">Cadastrar</button>
        </form>
        <p class="text-center mt-4">
            Já tem conta? <a href="#" onclick="closeModal('cadastro'); openModal('login');">Faça login</a>
        </p>
    `);
    document.body.appendChild(modal);
}

function showGuideModal() {
    // Redirect to guide registration
    window.location.href = '/guias.html#cadastro';
}

function createModal(id, title, content) {
    const modal = document.createElement('div');
    modal.id = `modal-${id}`;
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${title}</h2>
                <button onclick="closeModal('${id}')" class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    
    // Close on outside click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal(id);
        }
    });
    
    return modal;
}

function closeModal(id) {
    const modal = document.getElementById(`modal-${id}`);
    if (modal) {
        modal.remove();
    }
}

// Authentication functions
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            accessToken = data.access_token;
            
            localStorage.setItem('userData', JSON.stringify(currentUser));
            localStorage.setItem('accessToken', accessToken);
            
            gtag('event', 'login', { method: 'email' });
            
            closeModal('login');
            updateUIForLoggedInUser();
            
            alert('Login realizado com sucesso!');
        } else {
            alert('Email ou senha incorretos.');
        }
    } catch (error) {
        console.error('Erro no login:', error);
        alert('Erro ao fazer login. Tente novamente.');
    }
}

async function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const userType = document.getElementById('registerUserType').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                email,
                password,
                user_type: userType
            })
        });
        
        if (response.ok) {
            gtag('event', 'sign_up', { method: 'email' });
            
            closeModal('cadastro');
            alert('Cadastro realizado com sucesso! Faça login para continuar.');
            openModal('login');
        } else {
            const error = await response.json();
            alert(error.message || 'Erro ao cadastrar. Tente novamente.');
        }
    } catch (error) {
        console.error('Erro no cadastro:', error);
        alert('Erro ao cadastrar. Tente novamente.');
    }
}

function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('hidden');
    }
}

function logout() {
    currentUser = null;
    accessToken = null;
    
    localStorage.removeItem('userData');
    localStorage.removeItem('accessToken');
    
    gtag('event', 'logout');
    
    // Reload page to reset UI
    window.location.reload();
}

// Animation and scroll effects
function initializeAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationDelay = Math.random() * 0.3 + 's';
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);
    
    // Observe all cards
    setTimeout(() => {
        document.querySelectorAll('.estado-card, .trilha-card, .guia-card, .step, .depoimento, .conteudo-card').forEach(el => {
            observer.observe(el);
        });
    }, 100);
}

// Auto-rotate depoimentos
function initializeCarousel() {
    let depoimentoIndex = 0;
    setInterval(() => {
        const container = document.getElementById('depoimentosContainer');
        if (container && container.children.length > 0) {
            depoimentoIndex = (depoimentoIndex + 1) % container.children.length;
            container.style.transform = `translateX(-${depoimentoIndex * 370}px)`;
        }
    }, 5000);
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeAnimations();
    initializeCarousel();
});

// Add modal styles
const modalStyles = `
<style>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
}

.modal-content {
    background: white;
    border-radius: 1rem;
    padding: 2rem;
    max-width: 400px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
}

.modal-header h2 {
    margin: 0;
    color: var(--cinza-grafite);
}

.modal-close {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #666;
}

.form-group {
    margin-bottom: 1rem;
}

.form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 600;
    color: var(--cinza-grafite);
}

.form-group input,
.form-group select {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 0.5rem;
    font-size: 1rem;
    outline: none;
}

.form-group input:focus,
.form-group select:focus {
    border-color: var(--verde-floresta);
    box-shadow: 0 0 0 2px rgba(45, 106, 79, 0.1);
}

.full-width {
    width: 100%;
}

.text-center {
    text-align: center;
}

.mt-4 {
    margin-top: 1rem;
}

.user-menu {
    position: relative;
}

.user-dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    background: white;
    border-radius: 0.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    padding: 0.5rem 0;
    min-width: 150px;
    z-index: 1000;
}

.dropdown-item {
    display: block;
    padding: 0.5rem 1rem;
    color: var(--cinza-grafite);
    text-decoration: none;
    transition: background-color 0.3s ease;
}

.dropdown-item:hover {
    background-color: var(--cinza-claro);
}

.hidden {
    display: none;
}
</style>
`;

// Add styles to head
document.head.insertAdjacentHTML('beforeend', modalStyles);

