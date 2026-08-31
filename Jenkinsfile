pipeline {
    agent any

    tools {
        nodejs 'NodeJS 20'
    }

    parameters {
        choice(name: 'DEPLOY_ENV', choices: ['dev', 'staging', 'prod', 'none'], description: 'Target deployment environment')
        booleanParam(name: 'RUN_TESTS', defaultValue: false, description: 'Run Angular unit tests with Karma/ChromeHeadless')
        string(name: 'DOCKER_REGISTRY', defaultValue: 'docker.io', description: 'Docker registry URL (e.g. docker.io, ghcr.io, ECR)')
        string(name: 'IMAGE_NAME', defaultValue: 'finance-expense-frontend', description: 'Docker repository/image name')
        string(name: 'IMAGE_TAG', defaultValue: '', description: 'Custom image tag (defaults to build number if empty)')
    }

    environment {
        DOCKER_CREDENTIALS_ID = 'dockerhub-credentials'
        DOCKER_REGISTRY       = "${params.DOCKER_REGISTRY}"
        IMAGE_NAME            = "${params.IMAGE_NAME}"
        TAG                   = "${params.IMAGE_TAG ?: env.BUILD_NUMBER}"
        DOCKER_IMAGE          = "${env.DOCKER_REGISTRY != 'docker.io' ? env.DOCKER_REGISTRY + '/' : ''}${env.IMAGE_NAME}:${env.TAG}"
        DOCKER_IMAGE_LATEST   = "${env.DOCKER_REGISTRY != 'docker.io' ? env.DOCKER_REGISTRY + '/' : ''}${env.IMAGE_NAME}:latest"
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '15', artifactNumToKeepStr: '10'))
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout SCM') {
            steps {
                echo "===> [FRONTEND] Checking out source repository..."
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                script {
                    def frontendDir = fileExists('package.json') ? '.' : 'expense-tracker-frontend'
                    dir(frontendDir) {
                        echo "===> [FRONTEND] Installing dependencies via npm ci in ${frontendDir}..."
                        sh 'npm ci'
                    }
                }
            }
        }

        stage('Unit Tests') {
            when {
                expression { return params.RUN_TESTS }
            }
            steps {
                script {
                    def frontendDir = fileExists('package.json') ? '.' : 'expense-tracker-frontend'
                    dir(frontendDir) {
                        echo "===> [FRONTEND] Running Angular unit tests in ${frontendDir}..."
                        sh 'npm run test -- --no-watch --no-progress --browsers=ChromeHeadless'
                    }
                }
            }
            post {
                always {
                    junit testResults: '**/test-results/**/*.xml', allowEmptyResults: true
                }
            }
        }

        stage('Build Production Bundle') {
            steps {
                script {
                    def frontendDir = fileExists('package.json') ? '.' : 'expense-tracker-frontend'
                    dir(frontendDir) {
                        echo "===> [FRONTEND] Compiling Angular production bundle in ${frontendDir}..."
                        sh 'npm run build -- --configuration production'
                    }
                }
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    def frontendDir = fileExists('package.json') ? '.' : 'expense-tracker-frontend'
                    dir(frontendDir) {
                        def commitShort = sh(script: 'git rev-parse --short HEAD || echo "local"', returnStdout: true).trim()
                        env.GIT_COMMIT_SHORT = commitShort
                        echo "===> [FRONTEND] Building Docker Image: ${env.DOCKER_IMAGE} from ${frontendDir}..."
                        sh """
                            docker build -t ${env.DOCKER_IMAGE} \
                                         -t ${env.DOCKER_IMAGE_LATEST} \
                                         -t ${env.DOCKER_REGISTRY != 'docker.io' ? env.DOCKER_REGISTRY + '/' : ''}${env.IMAGE_NAME}:${commitShort} \
                                         -f Dockerfile .
                        """
                    }
                }
            }
        }

        stage('Docker Security Scan') {
            steps {
                echo "===> [FRONTEND] Running security scan on ${env.DOCKER_IMAGE}..."
                script {
                    sh '''
                        if command -v trivy >/dev/null 2>&1; then
                            trivy image --severity HIGH,CRITICAL --exit-code 0 ${DOCKER_IMAGE}
                        else
                            echo "Trivy scanner is not installed on this agent. Skipping scan."
                        fi
                    '''
                }
            }
        }

        stage('Push Docker Image') {
            when {
                anyOf {
                    branch 'main'
                    branch 'master'
                    tag 'v*'
                }
            }
            steps {
                echo "===> [FRONTEND] Pushing Docker image to ${env.DOCKER_REGISTRY}..."
                script {
                    withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS_ID, usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                        sh '''
                            echo "$DOCKER_PASS" | docker login ${DOCKER_REGISTRY} -u "$DOCKER_USER" --password-stdin
                            docker push ${DOCKER_IMAGE}
                            docker push ${DOCKER_IMAGE_LATEST}
                            docker push ${DOCKER_REGISTRY != 'docker.io' ? DOCKER_REGISTRY + '/' : ''}${IMAGE_NAME}:${GIT_COMMIT_SHORT}
                        '''
                    }
                }
            }
        }

        stage('Deploy Frontend') {
            when {
                expression { return params.DEPLOY_ENV != 'none' }
            }
            steps {
                echo "===> [FRONTEND] Deploying frontend to [${params.DEPLOY_ENV}] environment..."
                script {
                    switch (params.DEPLOY_ENV) {
                        case 'dev':
                            echo "Deploying to DEV container host / CDN..."
                            break
                        case 'staging':
                            echo "Deploying to STAGING environment..."
                            break
                        case 'prod':
                            echo "Deploying to PRODUCTION environment..."
                            break
                    }
                }
            }
        }
    }

    post {
        always {
            echo "===> [FRONTEND] Cleaning up workspace and temporary build images..."
            cleanWs()
            sh "docker rmi ${env.DOCKER_IMAGE} ${env.DOCKER_IMAGE_LATEST} || true"
        }
        success {
            echo "SUCCESS: Frontend pipeline build #${env.BUILD_NUMBER} completed successfully."
        }
        failure {
            echo "FAILURE: Frontend pipeline build #${env.BUILD_NUMBER} failed."
        }
    }
}
