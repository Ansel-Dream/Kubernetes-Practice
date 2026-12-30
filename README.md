# Express + Kubernetes ConfigMap & Secret Lab

A small Express application for teaching environment-based configuration with Kubernetes.

## What students learn

- Local environment variables with `.env` and `dotenv`
- Non-sensitive settings in a Kubernetes ConfigMap
- Sensitive demo values in a Kubernetes Secret
- Injecting both resources using `envFrom`
- Checking application configuration without exposing secret values
- Deploying an Express container with 2 replicas and a NodePort Service

## 1. Run locally

```bash
cp .env.example .env
npm install
npm start
```

Open:
- `http://localhost:3000/`
- `http://localhost:3000/config`
- `http://localhost:3000/secret-check`
- `http://localhost:3000/health`

The `/config` endpoint never returns the password or API token. It only reports whether the secrets were loaded.

## 2. Build and push the Docker image

Replace `YOUR_DOCKERHUB_USERNAME` with your Docker Hub username.

```bash
docker build -t YOUR_DOCKERHUB_USERNAME/express-k8s-lab:1.0 .
docker login
docker push YOUR_DOCKERHUB_USERNAME/express-k8s-lab:1.0
```

Update the image field in `k8s/deployment.yaml` to match the image you pushed.

## 3. Deploy to Kubernetes

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.example.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
```

Check resources:

```bash
kubectl get all -n express-lab
kubectl get configmap,secret -n express-lab
kubectl get pods -n express-lab
```

For a local single-node cluster such as Minikube, access the NodePort with:

```bash
minikube service express-app -n express-lab
```

For other clusters, open `http://NODE_IP:30080` if the node/network permits NodePort access.

## 4. Verify ConfigMap and Secret injection

```bash
kubectl exec -n express-lab deploy/express-app -- printenv APP_ENV
kubectl exec -n express-lab deploy/express-app -- printenv DB_USER
kubectl exec -n express-lab deploy/express-app -- printenv DB_PASSWORD
```

The last command is for a controlled classroom demonstration only. Avoid printing secrets in real production environments, terminal recordings, or shared logs.

Then open `/config` and `/secret-check` through the Service. The application confirms that secret values are loaded without displaying them.

## 5. Change a ConfigMap value

Edit `k8s/configmap.yaml`, for example change `APP_ENV` to `staging`, then:

```bash
kubectl apply -f k8s/configmap.yaml
kubectl rollout restart deployment/express-app -n express-lab
kubectl rollout status deployment/express-app -n express-lab
```

Check the new value:

```bash
kubectl exec -n express-lab deploy/express-app -- printenv APP_ENV
```

Environment variables in already-running containers do not change automatically. Restarting the Pods makes them receive the updated values.

## 6. Change a Secret value

For this teaching lab, edit `stringData` in `k8s/secret.example.yaml`, apply it, and restart the Deployment:

```bash
kubectl apply -f k8s/secret.example.yaml
kubectl rollout restart deployment/express-app -n express-lab
```

Do not use this Git-managed example pattern for real production credentials. Prefer a secure secret-management workflow, restrict Secret access with RBAC, and enable encryption at rest for Kubernetes Secrets.

## 7. Cleanup

```bash
kubectl delete namespace express-lab
```

Deleting the namespace also deletes the lab resources inside it.

## Important teaching notes

- `.env` is for local development. Kubernetes does not automatically read your laptop's `.env` file.
- ConfigMap is for non-sensitive configuration.
- Secret is intended for sensitive values, but Base64 is encoding, not encryption.
- Do not commit real `.env` files or production secrets to Git.
- `envFrom` imports all keys from the referenced ConfigMap and Secret as environment variables.
