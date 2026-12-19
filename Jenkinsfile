pipeline {
    agent any
    environment {
        folderName = '' // Initialize the variable at the top level
    }
    stages {

        stage('Create Zip') {
            steps {
                script {
                    def timestamp = new Date().format('yyyyMMdd_HHmmss')
                    folderName = "latest_code_${timestamp}"
                    sh "pwd"
                    sh "npm install"
                    sh "ng build"
                    sh "mkdir -p /var/lib/jenkins/uat_cbp_admin_builds"
		            sh "cp /Jenkins-Scripts/uat_cbp_admin_script.yaml ."
		            sh "cp /Jenkins-Scripts/uat/inventory.ini ."
                    dir('/var/lib/jenkins/workspace/CBP-UAT-ADMIN-FE/dist'){
                    sh "zip -r /var/lib/jenkins/uat_cbp_admin_builds/${folderName}.zip class-booking-plus-admin-portal-web"
                    }

                }
            }
        }
        stage('Run Ansible') {
            steps {
                 sh "pwd"
                withEnv(['LATEST_CODE_FOLDER=${folderName}']) {
               sh "ansible-playbook -i inventory.ini uat_cbp_admin_script.yaml -e LATEST_CODE_FOLDER='${folderName}'"
                    }
               }
            }
    }
}


