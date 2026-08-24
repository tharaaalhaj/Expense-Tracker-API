CREATE TABLE users (
    id SERIAL PRIMARY KEY ,
    name varchar(250) not null ,
    email varchar (255) unique not null ,
    password varchar(255)  not null
);


CREATE TABLE expenses (
    id SERIAL PRIMARY KEY ,
    expense  NUMERIC(10, 2) not null ,
    expense_name varchar(225) not null ,
    expense_categories varchar(30) not null,
    expense_time date not null ,
    user_id integer not null,
    FOREIGN KEY (user_id) REFERENCES users(id)
    
);

----add

INSERT INTO expenses (expense,expense_categories,expense_time) VALUES($1,$2,$3) WHERE user_id =$4

----delete

DELETE FROM expenses WHERE id =$1 AND user_id =$2

---update

UPDATE expenses
    expense_time date not null ,
SET expense =$1 , expense_categories=$2 , expense_time=$3
WHERE id = $4 
AND user_id = $5 
 RETURNING *