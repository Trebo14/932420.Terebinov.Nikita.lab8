

\# Recipe Book - Entity Relationship Diagram



```mermaid

erDiagram

&#x20;   RECIPES ||--o{ INGREDIENTS : contains



&#x20;   RECIPES {

&#x20;       INTEGER id PK

&#x20;       TEXT name

&#x20;       TEXT difficulty

&#x20;       INTEGER cooking\_time

&#x20;       TEXT instructions

&#x20;   }



&#x20;   INGREDIENTS {

&#x20;       INTEGER id PK

&#x20;       INTEGER recipe\_id FK

&#x20;       TEXT name

&#x20;       REAL quantity

&#x20;       TEXT unit

&#x20;   }

```



