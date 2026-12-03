# GastroPulse PWA

Aplicativo de descoberta gastronômica e pedidos, desenvolvido com React e Vite.

## Requisitos

- Node.js 18 ou superior
- npm
- Navegador atualizado (Chrome ou Edge recomendado)

## Como executar

1. Extraia o ZIP.
2. Abra a pasta `GastroPulse` no VS Code.
3. Abra o terminal dentro da pasta.
4. Instale as dependências:

```bash
npm install
```

5. Inicie o projeto:

```bash
npm run dev
```

6. Abra o endereço mostrado no terminal, normalmente `http://localhost:5173`.

## Como testar

- **Cardápio:** use a busca e os filtros de categoria.
- **Detalhes:** clique na foto de um prato.
- **Pedidos:** clique em "Pedir" e confira a tela Meus pedidos.
- **Favoritos:** clique no coração de um prato.
- **Gestão:** abra a aba Gestão para cadastrar, editar e excluir pratos.
- **Foto:** no cadastro, escolha uma foto da galeria ou use a câmera em um dispositivo compatível.
- **Plano PRO:** clique em Pass PRO. A ativação é local e serve apenas para demonstrar as regras Freemium.
- **Geolocalização:** na área Gestão, clique em Localizar e permita o acesso.
- **Compartilhamento:** abra os detalhes de um prato e use o ícone de compartilhar.
- **Notificação:** em Meus pedidos, clique no botão de notificações e permita o recurso.
- **Offline:** depois de abrir o app uma vez, desconecte a internet e atualize. O app shell fica disponível pelo cache. Pedidos offline ficam salvos localmente.

## Recursos implementados

- PWA com `manifest.webmanifest`, Service Worker e Cache Storage.
- Cache dos arquivos do aplicativo e cache de imagens.
- Interface responsiva para celular e desktop.
- Transição entre telas com View Transitions API quando disponível.
- Animações de interface usando `transform` e `opacity`.
- Cadastro, edição e exclusão de pratos com persistência em LocalStorage.
- Foto por câmera/galeria com redução no navegador usando Canvas.
- Geolocation API, Vibration API, Web Share API e Notifications API.
- Pedidos salvos localmente e fila demonstrativa para sincronização após reconexão.
- Regras Freemium: limite de dois cupons no plano Free e desbloqueio demonstrativo do PRO.

## Observações importantes

- Os pedidos são uma simulação local. Para envio real a um restaurante, seria necessário criar uma API/backend.
- A sincronização em segundo plano usa Background Sync quando o navegador oferece suporte. O Service Worker avisa a página para atualizar os pedidos locais.
- O acesso à câmera, geolocalização, notificações e instalação PWA precisa de contexto seguro: HTTPS ou `localhost`.
- O navegador pode não oferecer suporte a todas as APIs. Nesses casos, o app apresenta uma mensagem ou usa uma alternativa simples.
- Os dados ficam no navegador por meio de LocalStorage. Limpar os dados do navegador apaga os cadastros, favoritos e pedidos.
- Os ícones PNG precisam ser adicionados em `public/icons/` como `icon-192.png` e `icon-512.png` para concluir a identidade visual do manifesto.

## Performance

A interface prioriza animações com `transform` e `opacity`, evitando animar propriedades que provocam recálculo de layout. As imagens são carregadas diretamente por URL e o Service Worker armazena imagens acessadas para uso posterior.

Para medir o resultado, execute o projeto em modo de produção:

```bash
npm run build
npm run preview
```

Depois, abra o endereço informado e rode o Lighthouse no Chrome DevTools, nas categorias Performance e Progressive Web App quando disponível. Registre no relatório os resultados reais obtidos no seu computador.

## Estrutura

```text
GastroPulse/
├── public/
│   ├── icons/
│   ├── manifest.webmanifest
│   ├── offline.html
│   └── sw.js
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── style.css
├── index.html
├── package.json
└── vite.config.js
```
