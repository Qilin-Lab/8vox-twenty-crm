import { bucket, defineRailway, github, postgres, project, redis, service, volume } from "railway/iac";

const REGION = "asia-southeast1-eqsg3a";

export default defineRailway(() => {
  const Postgres = postgres("Postgres", { region: REGION });
  Postgres.deploy = { multiRegionConfig: { [REGION]: { numReplicas: 1 } } };
  Postgres.networking = { privateNetworkEndpoint: "postgres" };

  // noeviction: Twenty's BullMQ job queue silently loses jobs if Redis evicts keys.
  const Redis = redis("Redis", { region: REGION });
  Redis.deploy = {
    multiRegionConfig: { [REGION]: { numReplicas: 1 } },
    startCommand:
      "/bin/sh -c \"rm -rf $RAILWAY_VOLUME_MOUNT_PATH/lost+found/ && exec docker-entrypoint.sh redis-server --requirepass $REDIS_PASSWORD --save 60 1 --dir $RAILWAY_VOLUME_MOUNT_PATH --maxmemory-policy noeviction\"",
  };
  Redis.networking = { privateNetworkEndpoint: "redis" };

  const volumeDefaults = { alerts: { usage: { "100": {}, "80": {}, "95": {} } }, allowOnlineResize: true, region: REGION, sizeMB: 50000 };
  const postgresVolume = volume("postgres-volume", volumeDefaults);
  const redisVolume = volume("redis-volume", volumeDefaults);

  // Uploaded files live in a bucket, not a volume: a volume attaches to one service, but server and worker both use files.
  const twentyFiles = bucket("twenty-files", { region: "sin" });

  const twentyApp = {
    source: github("Qilin-Lab/qilin-twenty-crm", { branch: "main", checkSuites: false }),
    build: { buildEnvironment: "V3", builder: "DOCKERFILE", dockerfilePath: "packages/twenty-docker/twenty/Dockerfile" },
    replicas: { [REGION]: 1 },
  } as const;

  // Long healthcheck timeout: first boot runs all database migrations before the server listens.
  const qilinTwentyCrm = service("qilin-twenty-crm", {
    ...twentyApp,
    healthcheckPath: "/healthz",
    healthcheckTimeout: 600,
  });

  const qilinTwentyWorker = service("qilin-twenty-worker", {
    ...twentyApp,
    startCommand: "yarn worker:prod",
  });

  return project("Qilin-Twenty", {
    variables: { managed: false },
    resources: [qilinTwentyCrm, qilinTwentyWorker, Postgres, Redis, postgresVolume, redisVolume, twentyFiles],
  });
});
