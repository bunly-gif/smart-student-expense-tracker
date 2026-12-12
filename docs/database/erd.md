
# Smart Student Expense Tracker — ERD

```mermaid
erDiagram
    USER o|--o{ CATEGORY : creates
    USER ||--o{ TRANSACTION : owns
    USER ||--o{ BUDGET : sets
    USER ||--o{ SAVINGS_GOAL : creates
    USER ||--o{ IMPORT_BATCH : uploads

    TRANSACTION ||--o{ TRANSACTION_ALLOCATION : contains
    CATEGORY ||--o{ TRANSACTION_ALLOCATION : assigned_to
    CATEGORY ||--o{ BUDGET : applies_to

    SAVINGS_GOAL ||--o{ GOAL_CONTRIBUTION : receives

    IMPORT_BATCH o|--o{ TRANSACTION : imports

    USER {
        int id PK
        string name
        string email
        string password
    }

    CATEGORY {
        int id PK
        string name
        string icon
        string type
        int userId FK
        boolean isDefault
    }

    TRANSACTION {
        int id PK
        string description
        decimal amount
        string type
        date date
        string source
        int userId FK
        int importBatchId FK
    }

    BUDGET {
        int id PK
        decimal amount
        date month
        int userId FK
        int categoryId FK
    }

    SAVINGS_GOAL {
        int id PK
        string title
        decimal targetAmount
        date deadline
        int userId FK
    }

    GOAL_CONTRIBUTION {
        int id PK
        decimal amount
        date date
        string note
        int savingsGoalId FK
    }

    IMPORT_BATCH {
        int id PK
        string fileName
        string status
        int totalRows
        int importedRows
        int userId FK
    }

    TRANSACTION_ALLOCATION {
    int id PK
    decimal amount
    int transactionId FK
    int categoryId FK
    }
```
