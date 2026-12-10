
pipeline {
    agent any

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    tools {
        nodejs 'NodeJS-22'
    }

    environment {
        TRIVY_CACHE_DIR = '/var/lib/jenkins/.cache/trivy'
        IMAGE_TAG = "build-${BUILD_NUMBER}"
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Backend Validation') {
            steps {
                dir('backend') {
                    sh '''
                        npm ci --no-audit --no-fund
                        node --check index.js
                    '''
                }
            }
        }

        stage('Frontend Lint and Build') {
            steps {
                dir('frontend') {
                    sh '''
                        npm ci --no-audit --no-fund
                        npm run lint
                        npm run build
                    '''
                }
            }
        }

        stage('SonarQube Analysis') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('MediOps-SonarQube') {
                        withEnv(["PATH+SONAR=${scannerHome}/bin"]) {
                            sh '''
                                sonar-scanner \
                                  -Dsonar.projectKey=mediops360 \
                                  -Dsonar.projectName="MediOps 360" \
                                  -Dsonar.sources=backend,frontend \
                                  -Dsonar.exclusions=**/node_modules/**,**/dist/**,**/package-lock.json \
                                  -Dsonar.sourceEncoding=UTF-8
                            '''
                        }
                    }
                }
            }
        }

        stage('Trivy Filesystem Scan') {
    steps {
        sh '''
            mkdir -p "$TRIVY_CACHE_DIR"

            trivy fs \
              --cache-dir "$TRIVY_CACHE_DIR" \
              --scanners vuln,misconfig,secret \
              --severity HIGH,CRITICAL \
              --ignore-unfixed \
              --exit-code 1 \
              --skip-dirs terraform \
              .
        '''
    }
}

stage('Trivy Terraform Security Scan') {
    steps {
        sh '''
            echo "Scanning Terraform configuration..."

            trivy config \
              --cache-dir "$TRIVY_CACHE_DIR" \
              --severity HIGH,CRITICAL \
              --exit-code 0 \
              terraform/
        '''
    }
}
        stage('Docker Build') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-mediops',
                    usernameVariable: 'DOCKERHUB_USER',
                    passwordVariable: 'DOCKERHUB_TOKEN'
                )]) {
                    sh '''
                        docker build --pull \
                          -t "$DOCKERHUB_USER/mediops360-backend:$IMAGE_TAG" \
                          ./backend

                        docker build --pull \
                          -t "$DOCKERHUB_USER/mediops360-frontend:$IMAGE_TAG" \
                          ./frontend
                    '''
                }
            }
        }

        stage('Trivy Image Scan') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-mediops',
                    usernameVariable: 'DOCKERHUB_USER',
                    passwordVariable: 'DOCKERHUB_TOKEN'
                )]) {
                    sh '''
                        trivy image \
                          --cache-dir "$TRIVY_CACHE_DIR" \
                          --scanners vuln,secret \
                          --severity HIGH,CRITICAL \
                          --ignore-unfixed \
                          --exit-code 1 \
                          "$DOCKERHUB_USER/mediops360-backend:$IMAGE_TAG"

                        trivy image \
                          --cache-dir "$TRIVY_CACHE_DIR" \
                          --scanners vuln,secret \
                          --severity HIGH,CRITICAL \
                          --ignore-unfixed \
                          --exit-code 1 \
                          "$DOCKERHUB_USER/mediops360-frontend:$IMAGE_TAG"
                    '''
                }
            }
        }

        stage('Docker Hub Push') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-mediops',
                    usernameVariable: 'DOCKERHUB_USER',
                    passwordVariable: 'DOCKERHUB_TOKEN'
                )]) {
                    sh '''
                        set -eu

                        trap 'docker logout >/dev/null 2>&1 || true' EXIT

                        echo "$DOCKERHUB_TOKEN" | docker login \
                          --username "$DOCKERHUB_USER" \
                          --password-stdin

                        docker push "$DOCKERHUB_USER/mediops360-backend:$IMAGE_TAG"
                        docker push "$DOCKERHUB_USER/mediops360-frontend:$IMAGE_TAG"
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'MediOps 360 CI/CD pipeline completed successfully.'
        }

        failure {
            echo 'MediOps 360 pipeline failed. Check the failed stage logs.'
        }
    }
}
