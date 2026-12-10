# ---------- Etapa 1: compilar con Maven ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Primero solo el pom para cachear las dependencias
COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src
# Los tests se corren en una etapa propia del Jenkinsfile
RUN mvn -B package -DskipTests

# ---------- Etapa 2: imagen ligera solo con el JRE ----------
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app

# Usuario sin privilegios
RUN useradd --system --uid 1001 spring
USER spring

COPY --from=build /app/target/*.jar app.jar

# Limita la memoria (la instancia tiene 2 GB para 3 proyectos)
ENV JAVA_OPTS="-Xmx256m -Xms128m" \
    TZ=America/Mexico_City

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
