/**
 * Sistema Centralizado de Captura de Parâmetros UTM
 * Garante que todos os parâmetros UTM sejam capturados e salvos em todas as páginas
 * 
 * Parâmetros capturados:
 * - utm_source: Origem do tráfego
 * - utm_medium: Meio de marketing
 * - utm_campaign: Nome da campanha
 * - utm_term: Termos de busca (palavras-chave)
 * - utm_content: Conteúdo específico do link
 * - src: Fonte alternativa
 * - sck: Subcampanha/keyword
 */

(function() {
    'use strict';
    
    // Lista completa de parâmetros UTM a serem capturados
    const UTM_PARAMS = [
        'utm_source',
        'utm_medium', 
        'utm_campaign',
        'utm_term',
        'utm_content',
        'src',
        'sck'
    ];
    
    /**
     * Captura e salva todos os parâmetros UTM da URL atual
     * Também verifica parâmetros já salvos no localStorage
     */
    function captureUtmParams() {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const capturedParams = {};
            let hasNewParams = false;
            
            // Capturar parâmetros da URL atual
            UTM_PARAMS.forEach(key => {
                const value = urlParams.get(key);
                if (value && value.trim() !== '') {
                    const trimmedValue = value.trim();
                    capturedParams[key] = trimmedValue;
                    
                    // Salvar no localStorage (sobrescreve se já existir)
                    const existingValue = localStorage.getItem(key);
                    if (existingValue !== trimmedValue) {
                        localStorage.setItem(key, trimmedValue);
                        hasNewParams = true;
                    }
                }
            });
            
            // Se não houver parâmetros na URL, tentar recuperar do localStorage
            if (Object.keys(capturedParams).length === 0) {
                UTM_PARAMS.forEach(key => {
                    const savedValue = localStorage.getItem(key);
                    if (savedValue) {
                        capturedParams[key] = savedValue;
                    }
                });
            }
            
            // Log apenas se houver novos parâmetros capturados
            if (hasNewParams && Object.keys(capturedParams).length > 0) {
                console.log('✅ Parâmetros UTM capturados:', capturedParams);
            }
            
            return capturedParams;
        } catch (error) {
            console.warn('⚠️ Erro ao capturar parâmetros UTM:', error);
            return {};
        }
    }
    
    /**
     * Monta URL com parâmetros UTM preservados
     * @param {string} destino - URL de destino
     * @returns {string} URL com parâmetros UTM
     */
    function montarURLComUTM(destino) {
        try {
            const params = new URLSearchParams();
            let hasParams = false;
            
            // Adicionar parâmetros do localStorage
            UTM_PARAMS.forEach(key => {
                const valor = localStorage.getItem(key);
                if (valor && valor.trim() !== '') {
                    params.set(key, valor.trim());
                    hasParams = true;
                }
            });
            
            // Também verificar parâmetros na URL atual (prioridade)
            const urlParams = new URLSearchParams(window.location.search);
            UTM_PARAMS.forEach(key => {
                const valor = urlParams.get(key);
                if (valor && valor.trim() !== '') {
                    params.set(key, valor.trim());
                    hasParams = true;
                }
            });
            
            if (hasParams) {
                const separator = destino.includes('?') ? '&' : '?';
                return `${destino}${separator}${params.toString()}`;
            }
            
            return destino;
        } catch (error) {
            console.warn('⚠️ Erro ao montar URL com UTM:', error);
            return destino;
        }
    }
    
    /**
     * Obtém todos os parâmetros UTM salvos
     * @returns {Object} Objeto com todos os parâmetros UTM
     */
    function getAllUtmParams() {
        const params = {};
        UTM_PARAMS.forEach(key => {
            const valor = localStorage.getItem(key);
            if (valor) {
                params[key] = valor;
            }
        });
        return params;
    }
    
    /**
     * Verifica se há parâmetros UTM salvos
     * @returns {boolean} True se houver parâmetros salvos
     */
    function hasUtmParams() {
        return UTM_PARAMS.some(key => localStorage.getItem(key) !== null);
    }
    
    // Capturar UTMs automaticamente quando o script carregar
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', captureUtmParams);
        } else {
            captureUtmParams();
        }
    }
    
    // Capturar também quando a página estiver totalmente carregada (fallback)
    if (typeof window !== 'undefined') {
        window.addEventListener('load', function() {
            // Capturar novamente para garantir que não perdemos nenhum parâmetro
            captureUtmParams();
        });
    }
    
    // Exportar funções para uso global
    if (typeof window !== 'undefined') {
        window.captureUtmParams = captureUtmParams;
        window.montarURLComUTM = montarURLComUTM;
        window.getAllUtmParams = getAllUtmParams;
        window.hasUtmParams = hasUtmParams;
        window.UTM_PARAMS = UTM_PARAMS; // Lista de parâmetros para referência
    }
    
    console.log('✅ Sistema de captura UTM carregado');
})();

