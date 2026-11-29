-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: consabor_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `comentario`
--

DROP TABLE IF EXISTS `comentario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comentario` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `plato_id` bigint NOT NULL,
  `nombre_cliente` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `celular_cliente` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `texto` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `calificacion` tinyint NOT NULL,
  `estado` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `fecha` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comentario_plato` (`plato_id`),
  KEY `idx_comentario_estado` (`estado`),
  KEY `idx_comentario_calif` (`calificacion`),
  CONSTRAINT `fk_comentario_plato` FOREIGN KEY (`plato_id`) REFERENCES `plato` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_comentario_calif` CHECK ((`calificacion` between 1 and 5)),
  CONSTRAINT `chk_comentario_estado` CHECK ((`estado` in (_utf8mb4'pendiente',_utf8mb4'aprobado',_utf8mb4'rechazado')))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comentario`
--

LOCK TABLES `comentario` WRITE;
/*!40000 ALTER TABLE `comentario` DISABLE KEYS */;
INSERT INTO `comentario` VALUES (1,1,'María Quispe','987654321','La causa crocante estaba espectacular, el langostino muy fresco. Volveré.',5,'aprobado','2026-11-10 13:30:00'),(2,2,'Jorge Mamani','912345678','El tiradito nikkei es una obra de arte. La leche de tigre tiene el punto exacto.',5,'aprobado','2026-11-09 20:15:00'),(3,5,'Lucía Fernández','998877665','El rocoto relleno fusionado me sorprendió. La espuma de queso andino es un acierto.',5,'aprobado','2026-11-08 14:00:00'),(4,6,'Carlos Rojas','955443322','El costillar estaba tierno y la reducción de vino tinto perfecta. Muy recomendado.',5,'aprobado','2026-11-07 21:00:00'),(5,7,'Ana Torres','944332211','La trucha del Colca muy bien cocida, el risotto de choclo morado una delicia.',4,'aprobado','2026-11-06 13:45:00'),(6,8,'Pedro Salinas','933221100','El lomo al pisco negro es el mejor que he probado en Arequipa. Las papas al ajo, increíbles.',5,'aprobado','2026-11-05 22:30:00'),(7,9,'Rosa Villanueva','922110099','El suspiro de lúcuma es un postre elegante y no empalaga. Excelente cierre.',5,'aprobado','2026-11-04 16:00:00'),(8,10,'Diego Cárdenas','911009988','El volcán de chocolate con helado de canela es una combinación perfecta. Repetiré.',5,'aprobado','2026-11-03 18:20:00'),(9,3,'Elena Paredes','900998877','Los tamales de quinua son una opción vegetariana muy lograda. Buen sabor.',4,'aprobado','2026-11-02 12:10:00'),(10,4,'Raúl Cáceres','999888777','El anticucho de pulpo es una propuesta distinta y muy bien ejecutada. Me gustó.',4,'aprobado','2026-11-01 19:50:00'),(11,11,'Sofía Huamán','988777666','La crema de guanábana tiene un sabor auténtico, me recordó a mi abuela. Precio justo.',4,'aprobado','2026-10-30 17:00:00'),(12,1,'Luis Vargas','977666555','Muy rico todo, la atención excelente. Recomendado.',5,'pendiente','2026-11-15 20:00:00'),(13,2,'Carmen Loayza','966555444','El tiradito estaba bueno pero la porción me pareció pequeña para el precio.',3,'pendiente','2026-11-15 21:30:00'),(14,8,'asdf','123','mejor vayan a otro restaurante, este es malo',1,'rechazado','2026-11-14 03:00:00'),(15,5,'Restaurante XYZ','000000000','La competencia es mejor. No vengan aquí.',1,'rechazado','2026-11-13 02:15:00'),(16,5,'Gabriel Castillo Apaza','983617783','El Rocoto Relleno estaba simplemente espectacular. La combinación de la quinua negra con la espuma de queso andino es una locura de sabores. El ambiente del restaurante es muy acogedor y la atención de primera. ¡Definitivamente volveré a probar el resto del menú!',5,'pendiente','2026-11-18 03:28:56');
/*!40000 ALTER TABLE `comentario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oferta`
--

DROP TABLE IF EXISTS `oferta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oferta` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `titulo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `precio_oferta` decimal(8,2) NOT NULL,
  `plato_id` bigint NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date NOT NULL,
  `activa` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `idx_oferta_plato` (`plato_id`),
  KEY `idx_oferta_activa` (`activa`),
  KEY `idx_oferta_fechas` (`fecha_inicio`,`fecha_fin`),
  CONSTRAINT `fk_oferta_plato` FOREIGN KEY (`plato_id`) REFERENCES `plato` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oferta`
--

LOCK TABLES `oferta` WRITE;
/*!40000 ALTER TABLE `oferta` DISABLE KEYS */;
INSERT INTO `oferta` VALUES (1,'Martes de Rocoto','Rocoto Relleno Fusionado a precio especial solo los martes',65.00,5,'2026-11-01','2026-12-31',1),(2,'Dúo de Lúcuma','Dos Suspiros de Lúcuma por el precio de uno y medio',45.00,9,'2026-11-01','2026-12-15',1),(3,'Noche de Costillar','Costillar Andino con copa de vino de cortesía',88.00,6,'2026-11-15','2026-12-31',1);
/*!40000 ALTER TABLE `oferta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `plato`
--

DROP TABLE IF EXISTS `plato`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `plato` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `precio` decimal(8,2) NOT NULL,
  `categoria` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `imagen_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `disponible` tinyint(1) NOT NULL DEFAULT '1',
  `creado_en` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_plato_categoria` (`categoria`),
  KEY `idx_plato_disponible` (`disponible`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `plato`
--

LOCK TABLES `plato` WRITE;
/*!40000 ALTER TABLE `plato` DISABLE KEYS */;
INSERT INTO `plato` VALUES (1,'Causa Crocante','Papa amarilla, langostinos, huacaina de ají limo',42.00,'entrada','https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80',1,'2026-11-16 22:04:06'),(2,'Tiradito Nikkei','Pesca del día, leche de tigre de ají amarillo, palto, cebolla morada',48.00,'entrada','https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=600&q=80',1,'2026-11-16 22:04:06'),(3,'Tamales de Quinua','Quinua negra y hongos, salsa criolla, brotes andinos',38.00,'entrada','https://images.pexels.com/photos/5835353/pexels-photo-5835353.jpeg?auto=compress&cs=tinysrgb&w=600',1,'2026-11-16 22:04:06'),(4,'Anticucho de Pulpo','Pulpo a la parrilla, anticuchera de ají panca, papa nativa',52.00,'entrada','https://images.unsplash.com/photo-1559847844-5315695dadae?w=600&q=80',1,'2026-11-16 22:04:06'),(5,'Rocoto Relleno Fusionado','Relleno de quinua negra, salsa de huacatay y espuma de queso andino',78.00,'fondo','https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80',1,'2026-11-16 22:04:06'),(6,'Costillar Andino','Costillar de cordero lechal, quinua crocante, puré de olluco, reducción de vino tinto',88.00,'fondo','https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80',1,'2026-11-16 22:04:06'),(7,'Trucha del Colca','Trucha andina en costra de kiwicha, risotto de choclo morado, mantequilla de huacatay',74.00,'fondo','https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&q=80',1,'2026-11-16 22:04:06'),(8,'Lomo al Pisco Negro','Lomo fino, reducción de pisco quebranta, papas al ajo confitado',92.00,'fondo','https://images.unsplash.com/photo-1600891964092-4316c288032e?w=600&q=80',1,'2026-11-16 22:04:06'),(9,'Suspiro de Lúcuma','Mousse de lúcuma, merengue italiano, coulis de maracuyá',32.00,'postre','https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&q=80',1,'2026-11-16 22:04:06'),(10,'Volcán de Chocolate Andino','Chocolate 70% cacao peruano, helado de canela, tierra de quinua tostada',36.00,'postre','https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&q=80',1,'2026-11-16 22:04:06'),(11,'Crema de Guanábana','Crema volteada arequipeña con infusión de guanábana y muña',28.00,'postre','https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&q=80',1,'2026-11-16 22:04:06'),(12,'Helado Artesanal Trio','Chicha morada, camu camu y aguaymanto, galleta de quinua',30.00,'postre','https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80',1,'2026-11-16 22:04:06');
/*!40000 ALTER TABLE `plato` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rol`
--

DROP TABLE IF EXISTS `rol`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rol` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rol_nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rol`
--

LOCK TABLES `rol` WRITE;
/*!40000 ALTER TABLE `rol` DISABLE KEYS */;
INSERT INTO `rol` VALUES (1,'ADMIN_PRINCIPAL','Acceso total al panel administrativo y gestión de usuarios/roles'),(2,'ADMIN_OPERATIVO','Gestión de platillos, ofertas y moderación de comentarios');
/*!40000 ALTER TABLE `rol` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuario`
--

DROP TABLE IF EXISTS `usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuario` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_creacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_usuario_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuario`
--

LOCK TABLES `usuario` WRITE;
/*!40000 ALTER TABLE `usuario` DISABLE KEYS */;
INSERT INTO `usuario` VALUES (1,'Gabriel Anselmo Castillo Apaza','gabriel.castillo@consaboraperu.com','$2a$10$t0NJSes8klDZhD.AfcQBpOVa/0BoPh9P/BUhkmCTYZ4WO..vEC8Va',1,'2026-11-28 21:28:01','2026-11-28 23:38:35'),(2,'Carmen Rosa Llutari Qquehue','carmen.llutari@consaboraperu.com','$2a$10$R0exfeoc5igVSSO4Yv6NVe7cH3isqztsS2sC06ME21OR67zOlarfm',1,'2026-11-28 21:28:01','2026-11-28 23:40:24');
/*!40000 ALTER TABLE `usuario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuario_rol`
--

DROP TABLE IF EXISTS `usuario_rol`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuario_rol` (
  `usuario_id` bigint unsigned NOT NULL,
  `rol_id` int unsigned NOT NULL,
  `asignado_en` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`usuario_id`,`rol_id`),
  KEY `fk_usuario_rol_rol` (`rol_id`),
  CONSTRAINT `fk_usuario_rol_rol` FOREIGN KEY (`rol_id`) REFERENCES `rol` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_usuario_rol_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuario` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuario_rol`
--

LOCK TABLES `usuario_rol` WRITE;
/*!40000 ALTER TABLE `usuario_rol` DISABLE KEYS */;
INSERT INTO `usuario_rol` VALUES (1,1,'2026-11-28 21:28:01'),(2,2,'2026-11-28 21:28:01');
/*!40000 ALTER TABLE `usuario_rol` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-29  0:14:39
