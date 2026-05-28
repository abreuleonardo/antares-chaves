# 🏫 Antares — Controle de Chaves · Sede Irmã Maria

Este é um sistema completo, moderno e altamente responsivo de controle de chaves projetado para o **Colégio Antares — Sede Irmã Maria**. Ele resolve de forma intuitiva o problema recorrente de localização e controle de chaves de salas e espaços da escola, permitindo aos funcionários e professores registrar retiradas e devoluções em tempo real, gerando histórico completo de movimentações.

---

## ✨ Características Principais

- **Visual Mobile-First**: Otimizado especificamente para celular (com menus inferiores de fácil acesso por uma só mão) e computadores (desktop).
- **Branding Antares**: Visual sóbrio e moderno com a paleta institucional (azul escuro primário e dourado sofisticado como detalhe).
- **Camada de Dados Desacoplada**: A lógica visual do frontend está totalmente isolada do backend/banco de dados, tornando a troca ou conexão com qualquer provedor futuro de banco de dados extremamente rápida e indolor.
- **Painel Geral (Dashboard)**: Estatísticas dinâmicas (Total, Disponíveis e Em uso), busca ágil por sala ou responsável e filtros de visualização de chaves por status.
- **Processo Integrado de Retirada e Devolução**: Cadastro rápido com um só clique e devolução automática sem burocracia.
- **Histórico Filtrado**: Rastreamento completo de movimentações com busca textual por nome de salas/professores, filtros por status e filtros por períodos específicos de datas (Hoje, Ontem, Últimos 7 dias).
- **CRUD Administrável Completo**: Métodos prontos para Criar, Ler, Atualizar (Renomear) e Deletar salas/chaves ou professores/funcionários do sistema.

---

## 📂 Estrutura de Pastas do Projeto

O código está estruturado para maximizar reutilização e manutenção fácil:

```text
/
├── .env.example             # Variáveis de ambiente exemplificadas (incluindo placeholders de Banco de Dados)
├── metadata.json            # Metadados e permissões globais do aplicativo
├── README.md                # Este documento de instruções
├── package.json             # Controle de dependências e scripts de execução
├── index.html               # Ponto de encache do Vite
├── tsconfig.json            # Configurações estritas do TypeScript
├── vite.config.ts           # Configurações do Vite build runner
│
└── src/
    ├── types.ts             # Declarações e interfaces de Tipos (Key, Responsible, Movement)
    ├── App.tsx              # Componente principal de layout e navegação responsiva (Tabs)
    ├── index.css            # Folha de estilo utilitário global com TailwindCSS 4
    ├── main.tsx             # Inicializador principal do React 19
    │
    ├── components/          # Componentes visuais refinados
    │   ├── Dashboard.tsx    # Painel interativo com cards, busca e formulário de retirada
    │   ├── HistoryLog.tsx   # Tabela em Desktop / Stacked cards em celular e filtros avançados
    │   └── AdminPanel.tsx   # Painel CRUD de salas, chaves e responsáveis
    │
    └── services/            # Camada de Dados Isolada
        └── keyControlService.ts # Métodos assíncronos de ler/gravar dados (Prontos p/ DB)
```

---

## 🛠️ Tecnologias Utilizadas

- **Frontend**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Micro-interações**: [Motion](https://motion.dev/)
- **Build Tool**: [Vite](https://vite.dev/)

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos
- Ter o [Node.js](https://nodejs.org/) instalado em sua máquina (recomenda-se versão 18 ou superior).

### Passo 1: Instalar dependências
No terminal do projeto, rode o comando:
```bash
npm install
```

### Passo 2: Configurar variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto contendo as instruções do `.env.example`:
```bash
cp .env.example .env
```
*(Preencha as variáveis de banco de dados se já possuir uma API de comunicação)*.

### Passo 3: Rodar em Desenvolvimento
Inicie o servidor localmente:
```bash
npm run dev
```
O Vite disponibilizará o sistema no endereço padrão: [http://localhost:3000](http://localhost:3000) (ou similar indicado no terminal).

---

## 🔌 Conectando a um Banco de Dados Real (Handoff de Arquitetura)

Toda a persistência está concentrada de maneira assíncrona no serviço em `src/services/keyControlService.ts`. No estado atual, as funções simulam delay de rede e utilizam `localStorage` para que o frontend seja 100% testável e funcional de imediato.

Para trocar para um banco de dados real, você apenas precisa substituir as funções de fetch internas **desse arquivo**. Abaixo estão os guias para conectores conhecidos:

### Exemplo: Integrando com Supabase / REST API
Se você optou por uma API externa ou Supabase client, basta substituir as solicitações do arquivo usando o `fetch` ou SDK correspondente:

```typescript
// Exemplo de como ficaria a função getKeys() em src/services/keyControlService.ts:
import { Key } from "../types";

export async function getKeys(): Promise<Key[]> {
  // Chamada de API utilizando a URL das variáveis de ambiente
  const response = await fetch(`${import.meta.env.VITE_DB_API_URL}/keys`, {
    headers: {
      "Authorization": `Bearer ${import.meta.env.VITE_DB_API_KEY}`,
      "Content-Type": "application/json"
    }
  });
  if (!response.ok) throw new Error("Falha ao comunicar com o servidor.");
  return await response.json();
}
```

### Exemplo: Integrando com Firebase Firestore
Para utilizar o Google Firebase Firestore, bastaria configurar o SDK e fazer a integração diretamente no arquivo:

```typescript
// Exemplo de como ficaria a função createWithdrawal() com Firebase Firestore:
import { db } from "./firebaseConfig"; // seu arquivo de inicialização do SDK Firebase
import { doc, updateDoc, collection, addDoc } from "firebase/firestore";

export async function createWithdrawal(keyId: string, responsibleId: string): Promise<Movement> {
  const movementData = {
    keyId,
    responsibleId,
    withdrawnAt: new Date().toISOString()
  };
  
  // 1. Atualizar o status da chave no Firestore
  const keyRef = doc(db, "keys", keyId);
  await updateDoc(keyRef, {
    isAvailable: false,
    currentResponsibleId: responsibleId,
    withdrawnAt: movementData.withdrawnAt
  });
  
  // 2. Criar o log de movimentação
  const docRef = await addDoc(collection(db, "movements"), movementData);
  
  return { id: docRef.id, ...movementData };
}
```

---

## ✅ Critérios de Qualidade Aplicados

1. **Facilidade com Uma Mão**: Botões grandes com padding de 44px+ de destino para cliques em displays de 375px+ assegurando conforto total para uso no celular.
2. **Consistência de Estado (Double-Check)**: Chaves em uso são travadas reativamente pela camada de serviço, impedindo que múltiplos usuários retirem o mesmo item simultaneamente.
3. **Padrão Antares**: Microinterações que trazem um sentimento nativo e confiável para os colaboradores.
