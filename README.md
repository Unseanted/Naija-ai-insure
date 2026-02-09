# InsureAI Naija - Proof of Concept

InsureAI Naija is a WhatsApp-first AI-powered insurance platform designed for the Nigerian market. This Proof of Concept (PoC) demonstrates the ability to onboard users, sell policies, and process claims using an automated conversational flow (simulated WhatsApp) and an Admin Dashboard.

## 🚀 Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Start PostgreSQL Database**:
    We use Docker to run a local Postgres instance.
    ```bash
    docker-compose up -d
    ```

3.  **Initialize Database**:
    ```bash
    # Generates Prisma Client and creates tables in Postgres
    npx prisma generate
    npx prisma db push
    ```

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

5.  **Open in Browser**:
    - **Simulator (Chat Bot)**: [http://localhost:3000/simulator](http://localhost:3000/simulator)
    - **Admin Dashboard**: [http://localhost:3000/admin/claims](http://localhost:3000/admin/claims)

## ☁️ Production / WhatsApp Integration

To use the **Real WhatsApp API**:

1.  Obtain credentials from the [Meta Developer Portal](https://developers.facebook.com/).
2.  Update `.env` with:
    - `WHATSAPP_ACCESS_TOKEN`
    - `WHATSAPP_PHONE_NUMBER_ID`
    - `WHATSAPP_VERIFY_TOKEN`
3.  Expose your local server using **ngrok**:
    ```bash
    ngrok http 3000
    ```
4.  Configure the Webhook URL in Meta Portal: `https://<your-ngrok-url>/api/webhook/whatsapp`

## 📂 Project Structure

The project follows a strict Client-Server separation within the `src` directory to maintain modularity and clear concerns.

### `src/server` (Backend Logic)
Contains all business logic, database interactions, and AI services. Code here runs strictly on the server.
- **`database/`**: Prisma Client configuration (`prisma.ts`).
- **`services/`**: Core business services (User, Policy, Claim) that interact with the DB.
- **`ai/`**: Mock AI services for NLU (intent detection) and Scoring (fraud/risk).
- **`fsm/`**: The **Finite State Machine** engine that drives the conversational logic.

### `src/client` (Frontend Components)
Contains reusable UI components and client-side assets.
- **`components/`**: React components used by the Pages (e.g., `SimulatorChat.tsx`).

### `src/app` (Routing & Glue)
Next.js App Router directory. This acts as the "Controller" layer, connecting Routes to the Server Logic or Client Components.
- **`api/`**: API Routes (e.g., `api/simulator/message`) that handle HTTP requests and call `src/server` logic.
- **`admin/`**: Server Components for the Admin Dashboard.
- **`simulator/`**: Client Page that renders the Simulator UI.
