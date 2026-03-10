// script.js - Lógica da aplicação de previsão do tempo

// Substitua 'SUA_API_KEY' pela sua chave da API do OpenWeatherMap
const API_KEY = '666060fc76bb4c209494b8e88e39fecd';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Elementos do DOM
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherCard = document.getElementById('weather-card');
const themeToggle = document.getElementById('theme-toggle');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

// Carregar tema salvo
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

// Função para carregar dados salvos no localStorage ao carregar a página
window.onload = function() {
    const savedWeather = localStorage.getItem('clima_salvo');
    if (savedWeather) {
        const data = JSON.parse(savedWeather);
        displayWeather(data);
    }
    renderizarHistorico();
};

// Event listener para o botão de busca
searchBtn.addEventListener('click', function() {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
    }
});

// Event listener para o botão de limpar histórico
clearHistoryBtn.addEventListener('click', function() {
    if (confirm('Tem certeza que deseja limpar todo o histórico de cidades?')) {
        localStorage.removeItem('historico_cidades');
        renderizarHistorico();
    }
});

// Event listener para o toggle de tema
themeToggle.addEventListener('click', function() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
});

// Função para buscar o clima da API
async function fetchWeather(city) {
    // Mostrar loader
    searchBtn.disabled = true;
    searchBtn.innerHTML = 'Buscando...<span class="loading"></span>';

    try {
        const response = await fetch(`${API_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=pt_br`);
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Chave da API inválida. Verifique sua chave do OpenWeatherMap.');
            } else if (response.status === 404) {
                throw new Error('Cidade não encontrada. Verifique o nome digitado.');
            } else {
                throw new Error(`Erro na API: ${response.status} - ${response.statusText}`);
            }
        }
        
        const data = await response.json();
        
        // Salvar no localStorage
        localStorage.setItem('clima_salvo', JSON.stringify(data));
        
        // Adicionar ao histórico
        adicionarAoHistorico(city);
        
        // Exibir os dados
        displayWeather(data);
    } catch (error) {
        displayError(error.message);
    } finally {
        // Esconder loader
        searchBtn.disabled = false;
        searchBtn.innerHTML = 'Buscar';
    }
}

// Função para adicionar cidade ao histórico
function adicionarAoHistorico(city) {
    let historico = JSON.parse(localStorage.getItem('historico_cidades')) || [];
    
    // Remover duplicatas
    historico = historico.filter(c => c.toLowerCase() !== city.toLowerCase());
    
    // Adicionar no início
    historico.unshift(city);
    
    // Manter apenas 5
    if (historico.length > 5) {
        historico = historico.slice(0, 5);
    }
    
    localStorage.setItem('historico_cidades', JSON.stringify(historico));
    renderizarHistorico();
}

// Função para renderizar histórico
function renderizarHistorico() {
    const historico = JSON.parse(localStorage.getItem('historico_cidades')) || [];
    historyList.innerHTML = '';
    
    if (historico.length === 0) {
        historyList.innerHTML = '<p style="color: var(--text-color); font-style: italic; opacity: 0.7;">Nenhuma cidade pesquisada ainda.</p>';
        return;
    }
    
    historico.forEach((city, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'history-item';
        
        const btn = document.createElement('button');
        btn.className = 'history-btn';
        btn.textContent = city;
        btn.addEventListener('click', () => {
            cityInput.value = city;
            fetchWeather(city);
        });
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = '×';
        removeBtn.title = 'Remover do histórico';
        removeBtn.addEventListener('click', () => {
            removerDoHistorico(index);
        });
        
        itemDiv.appendChild(btn);
        itemDiv.appendChild(removeBtn);
        historyList.appendChild(itemDiv);
    });
}

// Função para remover uma cidade específica do histórico
function removerDoHistorico(index) {
    let historico = JSON.parse(localStorage.getItem('historico_cidades')) || [];
    historico.splice(index, 1);
    localStorage.setItem('historico_cidades', JSON.stringify(historico));
    renderizarHistorico();
}

// Função para exibir os dados do clima no card
function displayWeather(data) {
    const { name, main, weather } = data;
    const temp = Math.round(main.temp);
    const description = weather[0].description;
    const icon = weather[0].icon;
    
    weatherCard.innerHTML = `
        <h2>${name}</h2>
        <div class="temp">${temp}°C</div>
        <div class="description">${description}</div>
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}">
    `;
    weatherCard.classList.add('show');
}

// Função para exibir erro
function displayError(message) {
    weatherCard.innerHTML = `<div class="error">${message}</div>`;
    weatherCard.classList.add('show');
}