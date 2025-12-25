const SyncLog = require("../models/SyncLog");
const User = require("../models/User");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const Goal = require("../models/Goal");
const Account = require("../models/Account");
const Category = require("../models/Category");
const Bill = require("../models/Bill");
const Subscription = require("../models/Subscription");
const Balance = require("../models/Balance");
const Payment = require("../models/Payment");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

// Models mapping
const models = {
  groups: Group,
  expenses: Expense,
  transactions: Transaction,
  budgets: Budget,
  goals: Goal,
  accounts: Account,
  categories: Category,
  bills: Bill,
  subscriptions: Subscription,
  balances: Balance,
  payments: Payment,
};

// @desc    Push changes from client to server
// @route   POST /api/sync/push
// @access  Private
const push = asyncHandler(async (req, res) => {
  const { changes, deviceId, clientVersion, platform, lastSyncAt } = req.body;

  if (!deviceId) {
    throw new AppError("Device ID is required", 400, "MISSING_DEVICE_ID");
  }

  // Create sync log
  const syncLog = await SyncLog.create({
    user: req.userId,
    deviceId,
    syncType: lastSyncAt ? "incremental" : "full",
    status: "in_progress",
    clientVersion,
    platform,
  });

  const results = {
    created: [],
    updated: [],
    errors: [],
  };

  try {
    // Process each model type
    for (const [modelName, items] of Object.entries(changes || {})) {
      const Model = models[modelName];
      if (!Model) {
        results.errors.push({ model: modelName, error: "Unknown model" });
        continue;
      }

      for (const item of items) {
        try {
          const { clientId, _deleted, ...data } = item;

          if (!clientId) {
            results.errors.push({
              model: modelName,
              error: "Missing clientId",
              item,
            });
            continue;
          }

          // Find existing by clientId
          const existing = await Model.findOne({
            clientId,
            user: req.userId,
          });

          if (_deleted) {
            // Handle deletion
            if (existing) {
              existing.isDeleted = true;
              await existing.save();
              results.updated.push({
                model: modelName,
                clientId,
                action: "deleted",
              });
            }
          } else if (existing) {
            // Update existing
            // Check for conflicts (server has newer changes)
            if (lastSyncAt && existing.updatedAt > new Date(lastSyncAt)) {
              // Server wins - skip client update
              syncLog.conflicts++;
              results.errors.push({
                model: modelName,
                clientId,
                error: "Conflict: server has newer data",
                serverData: existing,
              });
            } else {
              // Client wins - update server
              Object.assign(existing, data);
              await existing.save();
              results.updated.push({
                model: modelName,
                clientId,
                serverId: existing._id,
                action: "updated",
              });
            }
          } else {
            // Create new
            const newItem = await Model.create({
              ...data,
              clientId,
              user: req.userId,
            });
            results.created.push({
              model: modelName,
              clientId,
              serverId: newItem._id,
              action: "created",
            });
          }
        } catch (error) {
          results.errors.push({
            model: modelName,
            clientId: item.clientId,
            error: error.message,
          });
        }
      }
    }

    // Update sync log
    syncLog.status = "completed";
    syncLog.itemsPushed = results.created.length + results.updated.length;
    syncLog.completedAt = new Date();
    await syncLog.save();

    res.json({
      success: true,
      message: "Sync completed",
      data: {
        syncId: syncLog._id,
        ...results,
        summary: {
          created: results.created.length,
          updated: results.updated.length,
          errors: results.errors.length,
        },
      },
    });
  } catch (error) {
    syncLog.status = "failed";
    syncLog.errors.push({
      model: "sync",
      operation: "push",
      error: error.message,
    });
    await syncLog.save();
    throw error;
  }
});

// @desc    Pull changes from server to client
// @route   GET /api/sync/pull
// @access  Private
const pull = asyncHandler(async (req, res) => {
  const { lastSyncAt, deviceId, modelsToSync } = req.query;

  if (!deviceId) {
    throw new AppError("Device ID is required", 400, "MISSING_DEVICE_ID");
  }

  const syncDate = lastSyncAt ? new Date(lastSyncAt) : new Date(0);
  const modelList = modelsToSync
    ? modelsToSync.split(",")
    : Object.keys(models);

  const changes = {};
  let totalItems = 0;

  for (const modelName of modelList) {
    const Model = models[modelName];
    if (!Model) continue;

    let query = {
      user: req.userId,
      updatedAt: { $gt: syncDate },
    };

    // Special handling for groups (user might be member but not owner)
    if (modelName === "groups") {
      query = {
        "members.user": req.userId,
        updatedAt: { $gt: syncDate },
      };
    }

    // For balances
    if (modelName === "balances") {
      query = {
        user: req.userId,
        updatedAt: { $gt: syncDate },
      };
    }

    const items = await Model.find(query).lean();

    if (items.length > 0) {
      changes[modelName] = items;
      totalItems += items.length;
    }
  }

  // Create sync log
  await SyncLog.create({
    user: req.userId,
    deviceId,
    syncType: lastSyncAt ? "incremental" : "full",
    status: "completed",
    itemsPulled: totalItems,
    startedAt: new Date(),
    completedAt: new Date(),
  });

  res.json({
    success: true,
    data: {
      changes,
      serverTime: new Date().toISOString(),
      totalItems,
    },
  });
});

// @desc    Full sync (bidirectional)
// @route   POST /api/sync
// @access  Private
const fullSync = asyncHandler(async (req, res) => {
  const { changes, lastSyncAt, deviceId, clientVersion, platform } = req.body;

  if (!deviceId) {
    throw new AppError("Device ID is required", 400, "MISSING_DEVICE_ID");
  }

  // Create sync log
  const syncLog = await SyncLog.create({
    user: req.userId,
    deviceId,
    syncType: lastSyncAt ? "incremental" : "full",
    status: "in_progress",
    clientVersion,
    platform,
  });

  const pushResults = {
    created: [],
    updated: [],
    errors: [],
  };

  try {
    // 1. Push client changes
    for (const [modelName, items] of Object.entries(changes || {})) {
      const Model = models[modelName];
      if (!Model) continue;

      for (const item of items) {
        try {
          const { clientId, _deleted, ...data } = item;

          if (!clientId) continue;

          const existing = await Model.findOne({
            clientId,
            user: req.userId,
          });

          if (_deleted) {
            if (existing) {
              existing.isDeleted = true;
              await existing.save();
              pushResults.updated.push({ model: modelName, clientId });
            }
          } else if (existing) {
            Object.assign(existing, data);
            await existing.save();
            pushResults.updated.push({
              model: modelName,
              clientId,
              serverId: existing._id,
            });
          } else {
            const newItem = await Model.create({
              ...data,
              clientId,
              user: req.userId,
            });
            pushResults.created.push({
              model: modelName,
              clientId,
              serverId: newItem._id,
            });
          }
        } catch (error) {
          pushResults.errors.push({
            model: modelName,
            clientId: item.clientId,
            error: error.message,
          });
        }
      }
    }

    // 2. Pull server changes
    const syncDate = lastSyncAt ? new Date(lastSyncAt) : new Date(0);
    const serverChanges = {};
    let pullCount = 0;

    for (const modelName of Object.keys(models)) {
      const Model = models[modelName];

      let query = {
        user: req.userId,
        updatedAt: { $gt: syncDate },
      };

      if (modelName === "groups") {
        query = {
          "members.user": req.userId,
          updatedAt: { $gt: syncDate },
        };
      }

      const items = await Model.find(query).lean();

      if (items.length > 0) {
        serverChanges[modelName] = items;
        pullCount += items.length;
      }
    }

    // Update sync log
    syncLog.status = "completed";
    syncLog.itemsPushed =
      pushResults.created.length + pushResults.updated.length;
    syncLog.itemsPulled = pullCount;
    syncLog.conflicts = pushResults.errors.length;
    syncLog.completedAt = new Date();
    await syncLog.save();

    res.json({
      success: true,
      data: {
        syncId: syncLog._id,
        pushed: {
          created: pushResults.created.length,
          updated: pushResults.updated.length,
          errors: pushResults.errors,
        },
        pulled: serverChanges,
        serverTime: new Date().toISOString(),
      },
    });
  } catch (error) {
    syncLog.status = "failed";
    syncLog.errors.push({
      model: "sync",
      operation: "full",
      error: error.message,
    });
    await syncLog.save();
    throw error;
  }
});

// @desc    Get sync status
// @route   GET /api/sync/status
// @access  Private
const getStatus = asyncHandler(async (req, res) => {
  const { deviceId } = req.query;

  const query = { user: req.userId };
  if (deviceId) query.deviceId = deviceId;

  const lastSync = await SyncLog.findOne(query)
    .sort("-completedAt")
    .select("syncType status completedAt itemsPushed itemsPulled conflicts");

  const pendingChanges = {};
  let totalPending = 0;

  // Count items that haven't been synced
  for (const [modelName, Model] of Object.entries(models)) {
    const count = await Model.countDocuments({
      user: req.userId,
      clientId: { $exists: false },
      isDeleted: false,
    });
    if (count > 0) {
      pendingChanges[modelName] = count;
      totalPending += count;
    }
  }

  res.json({
    success: true,
    data: {
      lastSync,
      pendingChanges,
      totalPending,
    },
  });
});

// @desc    Get sync history
// @route   GET /api/sync/history
// @access  Private
const getHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, deviceId } = req.query;

  const query = { user: req.userId };
  if (deviceId) query.deviceId = deviceId;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const syncs = await SyncLog.find(query)
    .sort("-createdAt")
    .skip(skip)
    .limit(parseInt(limit))
    .select(
      "deviceId syncType status completedAt itemsPushed itemsPulled conflicts platform clientVersion"
    );

  const total = await SyncLog.countDocuments(query);

  res.json({
    success: true,
    data: syncs,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Resolve sync conflict
// @route   POST /api/sync/resolve
// @access  Private
const resolveConflict = asyncHandler(async (req, res) => {
  const { model, clientId, resolution, data } = req.body;

  const Model = models[model];
  if (!Model) {
    throw new AppError("Invalid model", 400, "INVALID_MODEL");
  }

  const item = await Model.findOne({
    clientId,
    user: req.userId,
  });

  if (!item) {
    throw new AppError("Item not found", 404, "ITEM_NOT_FOUND");
  }

  if (resolution === "client") {
    // Use client data
    Object.assign(item, data);
    await item.save();
  }
  // If resolution === 'server', do nothing (keep server data)

  res.json({
    success: true,
    message: "Conflict resolved",
    data: item,
  });
});

module.exports = {
  push,
  pull,
  fullSync,
  getStatus,
  getHistory,
  resolveConflict,
};
