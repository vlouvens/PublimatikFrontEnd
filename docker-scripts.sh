#!/bin/bash

# Scripts Docker pour Publimatik
# Utilisation: ./docker-scripts.sh [command]

set -e

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction d'aide
show_help() {
    echo -e "${BLUE}Scripts Docker pour Publimatik${NC}"
    echo ""
    echo "Utilisation: ./docker-scripts.sh [commande]"
    echo ""
    echo "Commandes disponibles:"
    echo "  build           - Construire l'image Docker"
    echo "  start           - Démarrer les conteneurs"
    echo "  stop            - Arrêter les conteneurs"
    echo "  restart         - Redémarrer les conteneurs"
    echo "  logs            - Afficher les logs"
    echo "  clean           - Nettoyer les conteneurs et volumes"
    echo "  dev             - Démarrer en mode développement"
    echo "  prod            - Démarrer en mode production"
    echo "  db-migrate      - Exécuter les migrations Prisma"
    echo "  db-seed         - Peupler la base de données"
    echo "  shell           - Accéder au shell du conteneur"
    echo "  help            - Afficher cette aide"
    echo ""
}

# Fonction pour afficher les messages
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERREUR] $1${NC}" >&2
}

warning() {
    echo -e "${YELLOW}[ATTENTION] $1${NC}"
}

# Fonctions principales
docker_build() {
    log "Construction de l'image Docker..."
    docker-compose build --no-cache
    log "Image construite avec succès!"
}

docker_start() {
    log "Démarrage des conteneurs..."
    docker-compose up -d
    log "Conteneurs démarrés! Application disponible sur http://localhost:3000"
}

docker_stop() {
    log "Arrêt des conteneurs..."
    docker-compose down
    log "Conteneurs arrêtés."
}

docker_restart() {
    log "Redémarrage des conteneurs..."
    docker-compose restart
    log "Conteneurs redémarrés!"
}

docker_logs() {
    log "Affichage des logs..."
    docker-compose logs -f publimatik-app
}

docker_clean() {
    warning "Cette action va supprimer tous les conteneurs, images et volumes."
    read -p "Êtes-vous sûr? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        log "Nettoyage en cours..."
        docker-compose down -v --rmi all
        docker system prune -f
        log "Nettoyage terminé."
    else
        log "Nettoyage annulé."
    fi
}

docker_dev() {
    log "Démarrage en mode développement..."
    docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d
    log "Mode développement actif!"
}

docker_prod() {
    log "Démarrage en mode production..."
    docker-compose up -d
    log "Mode production actif!"
}

docker_migrate() {
    log "Exécution des migrations Prisma..."
    docker-compose exec publimatik-app npx prisma db push
    log "Migrations terminées."
}

docker_seed() {
    log "Peuplement de la base de données..."
    docker-compose exec publimatik-app npm run seed-admin
    log "Base de données peuplée."
}

docker_shell() {
    log "Accès au shell du conteneur..."
    docker-compose exec publimatik-app sh
}

# Traitement des arguments
case "${1:-help}" in
    build)
        docker_build
        ;;
    start)
        docker_start
        ;;
    stop)
        docker_stop
        ;;
    restart)
        docker_restart
        ;;
    logs)
        docker_logs
        ;;
    clean)
        docker_clean
        ;;
    dev)
        docker_dev
        ;;
    prod)
        docker_prod
        ;;
    db-migrate)
        docker_migrate
        ;;
    db-seed)
        docker_seed
        ;;
    shell)
        docker_shell
        ;;
    help|*)
        show_help
        ;;
esac
