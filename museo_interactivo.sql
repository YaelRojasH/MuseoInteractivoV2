CREATE DATABASE IF NOT EXISTS museo_interactivo
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_general_ci;

USE museo_interactivo;

CREATE TABLE IF NOT EXISTS exposiciones (
    id INT(11) NOT NULL AUTO_INCREMENT,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    imagen VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_general_ci;

SELECT * FROM exposiciones;