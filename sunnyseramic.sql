
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

INSERT INTO users (username, password)
VALUES ('ahmed', '123');

select * from users

create table catergories(
id SERIAL PRIMARY key,
name varchar unique not null

)

create table products(
id int unique primary key,
name varchar unique not null,
category int references catergories(id) on delete cascade,
initail_stock int default 0,
price decimal not null
)

INSERT INTO catergories (name) VALUES
('Tae Mug'), ('Glazed Mug'), ('Stiker Mug'), ('Juic Mug');

INSERT INTO products (id,name, category, initail_stock, price)
VALUES
(40012,'Tapal tea', 1, 100, 50.00),
(40013,'Coffee Cup Small', 2, 200, 30.00),
(40014,'Flower Mug', 3, 150, 70.00),
(40015,'Tea Mug Classic', 1, 300, 40.00);
select * from products 
create table Production_Grades(
id serial primary key,
name varchar(2) unique not null,
description text
)
INSERT INTO Production_Grades (name) VALUES
('A'), ('B'), ('BB'), ('C');

select * from products
select * from raw_materila_products

drop table dealer

CREATE TABLE dealer (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    account_number VARCHAR(13) UNIQUE NOT NULL,
    bank_name VARCHAR(50) NOT NULL,
    phone_number BIGINT NOT NULL
);

INSERT INTO dealer (name, account_number, bank_name, phone_number) VALUES
('Ali Traders',       '1234567890123', 'HBL',        923001234567),
('Bright Supplies',   '9876543210987', 'MCB',        923004567890),
('Sunrise Dealers',   '4567891234567', 'UBL',        923008765432),
('Star Enterprises',  '7412589631470', 'Meezan',     923009876543),
('Global Distributors','8529637412589','Allied Bank',923007654321);
select * from dealer


create table Raw_material_trasactions (
int BIGSERIAL primary key,
raw_material_id int references raw_materila_products(id) not null,
trasaction_date date not null,
transaction_type VARCHAR(10) NOT NULL CHECK (transaction_type IN ('IN', 'OUT')),
quantity BIGINT NOT NULL,
price_per_unit NUMERIC(14,3) not n

)






INSERT INTO Raw_material_trasactions 
(raw_material_id, trasaction_date, transaction_type, quantity)
VALUES 
(2, '2025-08-20', 'OUT', 20);

select * from Raw_material_trasactions
DELETE  from Raw_material_trasactions


select rmp.name as Description ,rmp.unit as BaseUnit,
sum(
case 
when rmt.transaction_type='IN' and rmt.trasaction_date <'2025-08-01' then rmt.quantity
when rmt.transaction_type='OUT' and rmt.trasaction_date <'2025-08-01' then -rmt.quantity
end
) as Quantity,
Avg(
case 
when rmt.transaction_type='IN' and rmt.trasaction_date <'2025-08-01' then rmt.price_per_unit
when rmt.transaction_type='OUT' and rmt.trasaction_date <'2025-08-01' then -rmt.price_per_unit
end
) as PricePerUnit
,
sum(
case 
when rmt.transaction_type='IN' and (rmt.trasaction_date between '2025-08-02' and '2025-08-25') then rmt.quantity
end
) as PurchesedQuantity,
Avg(
case 
when rmt.transaction_type='IN' and (rmt.trasaction_date between '2025-01-01' and '2025-08-25') then rmt.price_per_unit
end
) as PricePerUnitforpurched
,
sum(
case 
when rmt.transaction_type='OUT' and (rmt.trasaction_date between '2025-08-02' and '2025-08-25') then rmt.quantity
end
) as ConsumedQuantity,
Avg(
case 
when rmt.transaction_type='OUT' and (rmt.trasaction_date between '2025-01-01' and '2025-08-25') then rmt.price_per_unit
end
) as PricePerUnitforConsumed

from raw_materila_products rmp
join Raw_material_trasactions rmt on rmt.raw_material_id =rmp.id
group by rmp.name,rmp.unit




WITH stock AS (
    SELECT 
        rmp.name AS Description,
        rmp.unit AS BaseUnit,

        -- Opening Quantity & Value
        SUM(
            CASE 
                WHEN rmt.transaction_type = 'IN' AND rmt.trasaction_date < '2025-08-01'
                    THEN rmt.quantity
                WHEN rmt.transaction_type = 'OUT' AND rmt.trasaction_date < '2025-08-01'
                    THEN -rmt.quantity
            END
        ) AS OpeningQuantity,

        SUM(
            CASE 
                WHEN rmt.transaction_type = 'IN' AND rmt.trasaction_date < '2025-08-01'
                    THEN rmt.quantity * rmt.price_per_unit
                WHEN rmt.transaction_type = 'OUT' AND rmt.trasaction_date < '2025-08-01'
                    THEN 0  -- OUT has no cost
            END
        ) AS OpeningValue,

        -- Purchased in period
        SUM(
            CASE 
                WHEN rmt.transaction_type = 'IN' 
                     AND rmt.trasaction_date BETWEEN '2025-08-02' AND '2025-08-25'
                    THEN rmt.quantity
            END
        ) AS PurchasedQuantity,

        SUM(
            CASE 
                WHEN rmt.transaction_type = 'IN' 
                     AND rmt.trasaction_date BETWEEN '2025-08-02' AND '2025-08-25'
                    THEN rmt.quantity * rmt.price_per_unit
            END
        ) AS PurchasedValue,

        -- Consumed in period
        SUM(
            CASE 
                WHEN rmt.transaction_type = 'OUT' 
                     AND rmt.trasaction_date BETWEEN '2025-08-02' AND '2025-08-25'
                    THEN rmt.quantity
            END
        ) AS ConsumedQuantity

    FROM raw_materila_products rmp
    JOIN Raw_material_trasactions rmt 
         ON rmt.raw_material_id = rmp.id
    GROUP BY rmp.name, rmp.unit
)
SELECT 
    Description,
    BaseUnit,
    OpeningQuantity,
    OpeningValue,
    PurchasedQuantity,
    PurchasedValue,
    ConsumedQuantity,

    -- Weighted Avg Cost = (OpeningValue + PurchasedValue) / (OpeningQty + PurchasedQty)
    CASE 
        WHEN (OpeningQuantity + PurchasedQuantity) > 0 
        THEN (OpeningValue + PurchasedValue) / (OpeningQuantity + PurchasedQuantity)
        ELSE 0
    END AS WeightedAvgPrice,

    -- Consumption Value = ConsumedQty × WeightedAvgPrice
    CASE 
        WHEN (OpeningQuantity + PurchasedQuantity) > 0
        THEN ConsumedQuantity * ((OpeningValue + PurchasedValue) / (OpeningQuantity + PurchasedQuantity))
        ELSE 0
    END AS ConsumedValue

FROM stock;

-- function 
CREATE OR REPLACE FUNCTION stock_report(start_date DATE, end_date DATE)
RETURNS TABLE (
    Description         TEXT,
    BaseUnit            TEXT,
    OpeningQuantity     BIGINT,
    OpeningValue        NUMERIC,
    PurchasedQuantity   BIGINT,
    PurchasedValue      NUMERIC,
    ConsumedQuantity    BIGINT,
    WeightedAvgPrice    NUMERIC,
    ConsumedValue       NUMERIC
)
LANGUAGE sql
AS $$
WITH stock AS (
    SELECT 
        rmp.name::TEXT  AS Description,
        rmp.unit::TEXT  AS BaseUnit,

        -- Opening qty (before start_date)
        COALESCE(SUM(
            CASE 
                WHEN rmt.transaction_type = 'IN'  AND rmt.trasaction_date < start_date THEN rmt.quantity
                WHEN rmt.transaction_type = 'OUT' AND rmt.trasaction_date < start_date THEN -rmt.quantity
            END
        ), 0)::BIGINT AS OpeningQuantity,

        -- Opening value (only IN before start_date)
        COALESCE(SUM(
            CASE 
                WHEN rmt.transaction_type = 'IN'  AND rmt.trasaction_date < start_date 
                    THEN (rmt.quantity::NUMERIC * rmt.price_per_unit)
            END
        ), 0)::NUMERIC AS OpeningValue,

        -- Purchases in period
        COALESCE(SUM(
            CASE 
                WHEN rmt.transaction_type = 'IN'
                 AND rmt.trasaction_date BETWEEN start_date AND end_date
                    THEN rmt.quantity
            END
        ), 0)::BIGINT AS PurchasedQuantity,

        COALESCE(SUM(
            CASE 
                WHEN rmt.transaction_type = 'IN'
                 AND rmt.trasaction_date BETWEEN start_date AND end_date
                    THEN (rmt.quantity::NUMERIC * rmt.price_per_unit)
            END
        ), 0)::NUMERIC AS PurchasedValue,

        -- Consumption in period (qty only)
        COALESCE(SUM(
            CASE 
                WHEN rmt.transaction_type = 'OUT'
                 AND rmt.trasaction_date BETWEEN start_date AND end_date
                    THEN rmt.quantity
            END
        ), 0)::BIGINT AS ConsumedQuantity
    FROM raw_materila_products    AS rmp
    JOIN Raw_material_trasactions AS rmt
      ON rmt.raw_material_id = rmp.id
    GROUP BY rmp.name, rmp.unit
)
SELECT 
    s.Description,
    s.BaseUnit,
    s.OpeningQuantity,
    s.OpeningValue,
    s.PurchasedQuantity,
    s.PurchasedValue,
    s.ConsumedQuantity,

    -- Weighted average price over opening + purchases
    CASE 
        WHEN (s.OpeningQuantity + s.PurchasedQuantity) > 0
             THEN (s.OpeningValue + s.PurchasedValue)
                  / NULLIF((s.OpeningQuantity + s.PurchasedQuantity), 0)
        ELSE 0::NUMERIC
    END AS WeightedAvgPrice,

    -- Consumption valued at that weighted average
    CASE 
        WHEN (s.OpeningQuantity + s.PurchasedQuantity) > 0
             THEN s.ConsumedQuantity::NUMERIC
                  * (
                      (s.OpeningValue + s.PurchasedValue)
                      / NULLIF((s.OpeningQuantity + s.PurchasedQuantity), 0)
                    )
        ELSE 0::NUMERIC
    END AS ConsumedValue
FROM stock AS s;
$$;



SELECT * FROM stock_report('2025-08-01', '2025-08-25');
