# Recipe Book - Entity Relationship Diagram


```mermaid
erDiagram
    RECIPES ||--o{ INGREDIENTS : contains
    RECIPES {
    INTEGER id PK
    TEXT name
    TEXT difficulty
    INTEGER cooking\_time
    TEXT instructions
    }

    INGREDIENTS {
        INTEGER id PK
        INTEGER recipe_id FK
        TEXT name
        REAL quantity
        TEXT unit
    }
```



