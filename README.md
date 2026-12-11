# IAB HospitalOS — MediOps-360

### End-to-End DevSecOps | AWS | Terraform | Jenkins | Docker | Kubernetes | Amazon EKS | Argo CD

**Project Developed and Deployed by Irfan Ahmad — DevOps Engineer**

[![GitHub](https://img.shields.io/badge/GitHub-Irfan--devops1-black?logo=github)](https://github.com/Irfan-devops1)
[![AWS](https://img.shields.io/badge/AWS-Cloud-orange?logo=amazonaws)](https://aws.amazon.com/)
[![Terraform](https://img.shields.io/badge/Terraform-IaC-844FBA?logo=terraform)](https://www.terraform.io/)
[![Jenkins](https://img.shields.io/badge/Jenkins-CI%2FCD-D24939?logo=jenkins)](https://www.jenkins.io/)
[![Docker](https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker)](https://www.docker.com/)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-Orchestration-326CE5?logo=kubernetes)](https://kubernetes.io/)
[![Argo CD](https://img.shields.io/badge/Argo%20CD-GitOps-EF7B4D?logo=argo)](https://argo-cd.readthedocs.io/)

---

## Project Overview

MediOps-360 is a hospital management application deployed through an end-to-end DevSecOps workflow on Amazon Web Services.

The project demonstrates how application development, infrastructure provisioning, security scanning, containerization, Kubernetes deployment, and GitOps-based continuous delivery can be integrated into a practical cloud-native deployment.

The application uses a React frontend, Node.js/Express backend, and PostgreSQL database. Jenkins automates application validation, security analysis, Docker image creation, and image publishing. Terraform provisions AWS infrastructure, Amazon EKS runs the containerized application, and Argo CD continuously monitors and reconciles Kubernetes resources against the desired configuration stored in Git.

**Note:** The AWS infrastructure used for the demonstration has been decommissioned after project completion. Screenshots in this repository are historical project evidence, not a representation of currently running AWS resources.

## Project Architecture

![MediOps-360 DevSecOps Architecture](screenshots/01-MediOps-360-DevSecOps-Architecture.png)

## Application Preview

![MediOps-360 Application](screenshots/02-mediops360-application.png)

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 16 |
| Source Control | Git, GitHub |
| Infrastructure as Code | Terraform |
| Cloud Platform | AWS |
| CI/CD | Jenkins |
| Code Quality | SonarQube |
| Security Scanning | Trivy |
| Containerization | Docker |
| Container Registry | Docker Hub |
| Container Orchestration | Kubernetes, Amazon EKS |
| GitOps | Argo CD |
| Networking | AWS VPC, Subnets, Internet Gateway, Security Groups |
| Storage | Amazon S3 Terraform Backend, EBS CSI, Persistent Volumes |

## Application Features

- Hospital dashboard and overview
- Patient management
- Appointment management
- Bed management
- Emergency management
- Department management
- Staff and task management
- Reports and analytics
- PostgreSQL-backed application data

## Repository Structure

```text
IAB-HospitalOS-MediOps-360/
│
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── ...
│
├── database/
│   ├── migrations/
│   └── ...
│
├── terraform/
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── modules/
│       └── eks/
│
├── kubernetes/
│   ├── namespace.yaml
│   ├── storageclass.yaml
│   ├── postgres-configmap.yaml
│   ├── postgres.yaml
│   ├── backend.yaml
│   ├── frontend.yaml
│   └── ...
│
├── argocd/
│   └── ...
│
├── docs/
│   └── screenshots/
│
├── compose.yaml
├── Jenkinsfile
├── .gitignore
├── INSTALLATION-GUIDE.md
└── README.md
```

*The structure above illustrates the main project directories. Refer to the repository for the complete file structure.*

---

## Installation and Deployment

You can deploy my project, IAB HospitalOS — MediOps-360, from scratch by following the step-by-step instructions in the installation guide.

This guide is designed to help DevOps engineers understand and implement the complete end-to-end DevSecOps workflow.

Follow the complete installation and deployment handbook:

**[INSTALLATION GUIDE — Step-by-Step Deployment](INSTALLATION-GUIDE.md)**

The guide covers:

- AWS account and IAM configuration
- Terraform infrastructure provisioning and S3 remote state
- Jenkins CI/CD setup
- SonarQube and Trivy security integration
- Docker image building and Docker Hub publishing
- Amazon EKS and Kubernetes deployment
- PostgreSQL persistent storage
- Argo CD GitOps and automated self-healing
- Application verification and infrastructure cleanup

---

# Project Implementation & Evidence

The following screenshots document the major implementation stages and the completed project.

## 1. Jenkins CI/CD Pipeline

The Jenkins pipeline automates source checkout, application validation, frontend build, code quality analysis, security scanning, Docker image creation, and Docker Hub publishing.

![Jenkins Pipeline](screenshots/03-jenkins-pipeline.png)

## 2. SonarQube Code Quality Analysis

SonarQube is integrated into Jenkins to analyze source code and identify code quality issues, bugs, maintainability problems, and security-related findings.

![SonarQube Analysis](screenshots/04-sonarqube-analysis.png)

## 3. Trivy Security Scanning

Trivy is used for filesystem and Docker image vulnerability scanning. The pipeline includes security checks before images are published.

## 4. Docker Image Publishing

The Jenkins pipeline builds and publishes the application images to Docker Hub.

**Backend image:**

```text
irfanahmadbhat/mediops360-backend
```

**Frontend image:**

```text
irfanahmadbhat/mediops360-frontend
```

![Docker Hub Images](screenshots/05-dockerhub-images.png)

## 5. Terraform and AWS Infrastructure

Terraform provisions the AWS infrastructure required for the application deployment.

The project includes:

- AWS VPC and networking resources
- Public and private infrastructure components as configured
- EC2 infrastructure
- Amazon EKS cluster and managed node group
- Amazon S3 remote Terraform state
- S3 native state locking using `use_lockfile = true`

**Terraform S3 Remote Backend**

![Terraform S3 Remote Backend](screenshots/17-terraform-s3-remote-backend.png)

**Terraform Initialization**

![Terraform Init](screenshots/18-terraform-init.png)

**Terraform EC2 Provisioning**

![Terraform EC2 Instance](screenshots/19-terraform-ec2-instance.png)

**Terraform State List**

![Terraform Initial State List](screenshots/20-terraform-initial-state-list.png)

**Terraform State Locking**

![Terraform State Locking](screenshots/21-terraform-state-locking.png)

**Terraform EKS Infrastructure**

![Terraform EKS Cluster](screenshots/22-terraform-eks-cluster.png)

## 6. Amazon EKS Cluster

The application runs on Amazon Elastic Kubernetes Service (EKS).

**Project cluster configuration:**

| Configuration | Value |
|---|---|
| Cluster name | `MediOps-360-eks` |
| Region | `ap-south-1` |
| Kubernetes version | `1.37` |
| Worker nodes | 2 |
| Node group | Managed Node Group |

**EKS Cluster Overview**

![EKS Cluster Overview](screenshots/06-eks-cluster-overview.png)

**EKS Cluster Created in AWS**

![EKS Cluster Created in AWS](screenshots/23-eks-cluster-created-aws.png)

**EKS Networking**

![EKS Cluster Networking](screenshots/13-eks-cluster-networking.png)

**EC2 Instances and Worker Nodes**

![EC2 Instances and Worker Nodes](screenshots/16-ec2-instance-and-worker-nodes.png)

**EKS Cluster Resources and Node Group**

![EKS Cluster Resources and Node Group](screenshots/14-eks-cluster-resources-nodes-node-group.png)

**EKS Add-ons**

![EKS Add-ons](screenshots/15-eks-add-ons.png)

## 7. Kubernetes Application Deployment

The application is deployed on Kubernetes using dedicated manifests for PostgreSQL, backend, frontend, services, storage, and application configuration.

The deployment includes:

- PostgreSQL StatefulSet
- Persistent Volume Claim
- gp3 StorageClass
- Backend Deployment and Service
- Frontend Deployment and NodePort Service
- ConfigMap and database Secret

**Kubernetes Workloads**

![Kubernetes Workloads](screenshots/07-eks-kubernetes-workloads.png)

**Kubernetes Resources**

![Kubernetes Resources](screenshots/11-k8s-all-resources.png)

**Application External Access Through EKS NodePort**

The frontend was exposed through Kubernetes NodePort `30080` during the demonstration.

![MediOps-360 Application External Access Through EKS NodePort](screenshots/12-mediops360-app-eks-nodeport-external-access.png)

*The historical external endpoint is no longer active because the demonstration infrastructure has been decommissioned.*

## 8. Argo CD GitOps

Argo CD implements GitOps-based continuous delivery by monitoring Kubernetes manifests stored in GitHub and reconciling the desired configuration with the Amazon EKS cluster.

**Argo CD Application**

![Argo CD Application](screenshots/08-argocd-application.png)

**Argo CD Resource Tree**

![Argo CD Resource Tree](screenshots/09-argocd-resource-tree.png)

## 9. Argo CD Self-Healing Demonstration

The project demonstrates automated self-healing by introducing manual configuration drift.

**Demonstration:**

1. Initial desired state: 2 frontend replicas.
2. Manual change: scale the Deployment to 1 replica.
3. Argo CD detects the configuration drift.
4. Self-heal restores the desired replica count to 2.

![Argo CD Self-Healing Replica Restoration](screenshots/10-argocd-self-healing-replica-restoration.png)

## 10. Infrastructure Cleanup

Terraform was used to manage infrastructure cleanup after the demonstration.

![Terraform Destroy](screenshots/24-terraform-destroy.png)

*The S3 remote state backend is separate from the infrastructure resources managed by Terraform and should be retained if the state file is still required.*

---

# Security Considerations

- Store credentials in Jenkins Credentials or an appropriate secrets manager.
- Do not commit `terraform.tfvars`, private keys, database passwords, or Kubernetes Secret manifests containing real credentials.
- Use IAM roles and least-privilege permissions.
- Enable encryption for Terraform remote state.
- Use S3 state locking to reduce concurrent state modification risks.
- Scan source files and container images with Trivy.
- Use SonarQube for source code quality analysis.
- Use non-root container users where supported.
- Restrict public access to cluster endpoints and application services.
- Rotate default passwords and remove unused credentials.

# Project Highlights

- AWS infrastructure provisioning using Terraform.
- Remote Terraform state management with Amazon S3.
- Jenkins-based CI/CD automation.
- SonarQube code quality analysis.
- Trivy filesystem and container image security scanning.
- Docker image creation and Docker Hub publishing.
- Kubernetes application deployment on Amazon EKS.
- PostgreSQL StatefulSet with persistent storage.
- Argo CD GitOps continuous delivery.
- Automated synchronization and self-healing demonstration.
- AWS infrastructure cleanup using Terraform.

# Author

**Irfan Ahmad**  
DevOps Engineer

- GitHub: [Irfan-devops1](https://github.com/Irfan-devops1)
- Project Repository: [IAB-HospitalOS-MediOps-360](https://github.com/Irfan-devops1/IAB-HospitalOS-MediOps-360)
- LinkedIn: [Irfan Ahmad](https://www.linkedin.com/in/irfan-ahmad-1b52098b/)

---

**Project Developed and Deployed by Irfan Ahmad — DevOps Engineer**

*IAB HospitalOS — MediOps-360 | AWS DevSecOps | Kubernetes | GitOps*
