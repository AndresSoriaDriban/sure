# Instalación Rápida del MCP Server de Sure

## 📋 Requisitos Previos

- ✅ Sure instalado y funcionando en `http://91.98.206.235:3000`
- ✅ API Key generada: `b4aed1265f2102ac22247c2149daff844278a9538e343cefbd9facba9b0bda08`
- ✅ Node.js 20+ instalado
- ✅ Claude Code (Desktop o CLI)

## 🚀 Pasos de Instalación

### 1. Instalar Dependencias

```bash
cd /home/user/sure/mcp-sure
npm install
```

### 2. Compilar el Proyecto

```bash
npm run build
```

### 3. Configurar Claude Code

Edita tu archivo de configuración de Claude Code:

**Ubicación del archivo:**
- macOS/Linux: `~/.config/claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

**Contenido a agregar:**

```json
{
  "mcpServers": {
    "sure": {
      "command": "node",
      "args": ["/home/user/sure/mcp-sure/build/index.js"],
      "env": {
        "SURE_API_KEY": "b4aed1265f2102ac22247c2149daff844278a9538e343cefbd9facba9b0bda08",
        "SURE_BASE_URL": "http://91.98.206.235:3000"
      }
    }
  }
}
```

**IMPORTANTE:** Ajusta la ruta en `args` a la ubicación real donde clonaste el repositorio.

### 4. Reiniciar Claude Code

Cierra y vuelve a abrir Claude Code para que cargue la nueva configuración.

## ✅ Verificar que Funciona

Una vez reiniciado Claude Code, pregúntale:

```
"¿Qué herramientas tienes disponibles para Sure?"
```

Deberías ver una lista de 8 herramientas:
- get_accounts
- get_transactions
- get_categories
- analyze_spending_by_category
- get_balance_summary
- get_recent_transactions
- search_transactions
- get_api_usage

## 🎯 Primeros Comandos para Probar

```
"¿Cuál es mi balance actual?"
"Muéstrame mis últimas transacciones"
"Analiza mis gastos del último mes"
"¿Cuánto gasté en restaurantes?"
```

## 🔧 Solución de Problemas

### El MCP server no aparece

1. Verifica que la ruta en `args` sea correcta
2. Asegúrate de haber compilado con `npm run build`
3. Revisa los logs de Claude Code

### Error de autenticación

1. Verifica que tu API key sea correcta
2. Asegúrate de que la key tenga scope `read`
3. Confirma que la key no haya expirado

### No puede conectarse a Sure

1. Verifica que Sure esté corriendo en `http://91.98.206.235:3000`
2. Asegúrate de que el puerto 3000 esté accesible desde tu máquina
3. Si Sure está en Docker, verifica que el puerto esté expuesto

## 📚 Documentación Completa

Ver [README.md](./README.md) para documentación completa de todas las herramientas disponibles.

## 🔒 Seguridad

- **NUNCA** compartas tu API key
- No subas el archivo de configuración con la key a Git
- Puedes revocar y regenerar la key en cualquier momento desde Sure

## 🎉 ¡Listo!

Ahora puedes pedirle a Claude que analice tus finanzas en tiempo real.
