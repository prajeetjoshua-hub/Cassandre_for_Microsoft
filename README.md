# Cassandré

Cassandré is Team Athena’s interactive Imagine Cup prototype for personal finance and borrowing decisions. Personal and Connect share a financial plan. The flagship scenario shows how verified fictional subscription savings change monthly affordability for two home-loan offers.

Demo website: [Cassandré on GitHub Pages](https://prajeetjoshua-hub.github.io/Cassandre_for_Microsoft/).

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use `npm run build` to type-check and create production assets, then `npm run preview` to serve them locally.

The application uses Vite, React, TypeScript, Motion, Recharts and LocalStorage. It adapts progress and class merging components from the MIT-licensed [shadcn-fintech](https://github.com/abderrahimghazali/shadcn-fintech) repository at revision `a905058c75a840896d27a16991f2e7cc1ca06f3f`. The [third-party license](THIRD_PARTY_LICENSE) retains the original attribution.

## Demo workspace

The default customer is Aarav, the flagship homebuyer. Use the customer selector or **Demo profiles** to open another case. Each profile keeps its own plan. **Settings → Reset this customer** restores a single profile, and **Reset entire demo** restores all plans and workspace preferences.

- **Personal** includes an overview, transaction history and editing, cash-flow event controls, goals, insights and subscription analysis.
- **Connect** includes the four home-purchase stages, two reducing-balance loan quotes, repayment charts, what-if scenarios and debt workflows.
- **Workspace tools** include notifications, command search with Ctrl/Cmd+K, a rule-based assistant, light and dark themes, optional sounds and presentation controls.

| Customer | Scenario |
| --- | --- |
| Aarav | Telecom benefits, subscription optimisation and home-loan comparison |
| Arjun | Home-loan affordability before and after a car EMI ends |
| Meera | Rent and EMI overlap before possession |
| Dev | Unused recurring payment |
| Neha | Delayed freelance invoice |
| Ishaan | Card statement versus illustrative instalments |
| Ananya | Bonus allocation and prepayment |
| Suresh | Education goal and an insurance renewal |
| Priya | Employment transition and savings runway |
| Farah | Family support split around payday |
| Ravi | Refinancing fee break-even and total repayment |

## Simulation scope

All balances, payments, mandates, entitlements, lender quotes, notifications and assistant responses are fictional and local. Changes update demo state. The application performs no external financial actions. Airtel and Jio bundles describe fictional benefits only.

The short-term forecast uses a dated scenario ledger. Transaction edits update the editable sample history, independent of the confirmed plan commitments. Repayment estimates use constant rates without prepayments except in Ananya’s case. The what-if lab changes a temporary draft and its timing preview keeps the current dated commitments. Workspace data is browser-local. See the [demo script](DEMO_SCRIPT.md) for expected figures and recording steps.
