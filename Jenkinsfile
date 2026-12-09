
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
                        echo "Installing backend dependencies..."
                        npm ci --no-audit --no-fund

                        echo "Checking backend JavaScript syntax..."
                        node --check index.js
                    '''
                }
            }
        }

        stage('Frontend Lint and Build') {
            steps {
                dir('frontend') {
                    sh '''
                        echo "Installing frontend dependencies..."
                        npm ci --no-audit --no-fund

                        echo "Running frontend lint..."
                        npm run lint

                        echo "Building production frontend..."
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

        stage('Trivy Filesystem Security Scan') {
            steps {
                sh '''
                    mkdir -p "$TRIVY_CACHE_DIR"

                    trivy fs \
                      --cache-dir "$TRIVY_CACHE_DIR" \
                      --scanners vuln,misconfig,secret \
                      --severity HIGH,CRITICAL \
                      --ignore-unfixed \
                      --exit-code 1 \
                      .
                '''
            }
        }
    }

    post {
        success {
            echo 'MediOps 360 CI pipeline completed successfully.'
        }

        failure {
            echo 'MediOps 360 CI pipeline failed. Review the stage logs.'
        }
    }
}
