// Pipeline de AgroFresh (job Multibranch: el mismo archivo sirve para "test" y "prod").
// Cada rama despliega su propio entorno con su propio .env guardado en Jenkins.
pipeline {
    agent any

    environment {
        // agrofresh-test o agrofresh-prod
        COMPOSE_PROJECT_NAME = "agrofresh-${env.BRANCH_NAME}"
    }

    options {
        disableConcurrentBuilds()
        timestamps()
    }

    stages {
        stage('Validar rama') {
            steps {
                script {
                    if (!(env.BRANCH_NAME in ['test', 'prod'])) {
                        currentBuild.result = 'NOT_BUILT'
                        error("La rama '${env.BRANCH_NAME}' no se despliega (solo test y prod).")
                    }
                }
            }
        }

        stage('Tests backend') {
            steps {
                // Maven corre dentro de un contenedor: no depende de lo instalado en el EC2
                sh '''
                    docker run --rm \
                      -v "$WORKSPACE/backend":/app -w /app \
                      -v agrofresh-m2:/root/.m2 \
                      maven:3.9-eclipse-temurin-17 mvn -B test
                '''
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'backend/target/surefire-reports/*.xml'
                }
            }
        }

        stage('Redes compartidas') {
            steps {
                // proxy-net (proxy inverso HTTPS) y db-net (MySQL compartida); no falla si ya existen
                sh '''
                    for red in proxy-net db-net; do
                      docker network inspect "$red" >/dev/null 2>&1 || docker network create "$red"
                    done
                '''
            }
        }

        stage('Parar servicios') {
            steps {
                withCredentials([file(credentialsId: "agrofresh-env-${env.BRANCH_NAME}", variable: 'ENV_FILE')]) {
                    sh 'docker compose --env-file "$ENV_FILE" down || true'
                }
            }
        }

        stage('Construir imágenes') {
            steps {
                withCredentials([file(credentialsId: "agrofresh-env-${env.BRANCH_NAME}", variable: 'ENV_FILE')]) {
                    sh 'docker compose --env-file "$ENV_FILE" build --no-cache'
                }
            }
        }

        stage('Levantar') {
            steps {
                withCredentials([file(credentialsId: "agrofresh-env-${env.BRANCH_NAME}", variable: 'ENV_FILE')]) {
                    sh 'docker compose --env-file "$ENV_FILE" up -d --force-recreate'
                }
            }
        }

        stage('Limpiar') {
            steps {
                // Solo imágenes huérfanas (<none>), no toca las de otros proyectos
                sh 'docker image prune -f'
            }
        }
    }

    post {
        success { echo "AgroFresh desplegado en ${env.BRANCH_NAME}" }
        failure { echo "Falló el despliegue de ${env.BRANCH_NAME}; no se tocó lo que estaba corriendo si fallaron los tests." }
    }
}
