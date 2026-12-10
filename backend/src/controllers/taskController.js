const mongoose = require("mongoose");
const Task = require("../models/Task");

const allowedStatuses = ["Pending", "In Progress", "Completed"];
const allowedPriorities = ["Low", "Medium", "High"];

function validateTask(body, partial = false) {
  const errors = [];
  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim().length < 2 || body.title.trim().length > 100)
      errors.push("Title must be between 2 and 100 characters");
  }
  if (body.description !== undefined && (typeof body.description !== "string" || body.description.length > 1000))
    errors.push("Description must be 1000 characters or fewer");
  if (body.status !== undefined && !allowedStatuses.includes(body.status))
    errors.push("Invalid status");
  if (body.priority !== undefined && !allowedPriorities.includes(body.priority))
    errors.push("Invalid priority");
  if (body.dueDate !== undefined && body.dueDate !== "" && Number.isNaN(Date.parse(body.dueDate)))
    errors.push("Invalid due date");
  return errors;
}

exports.list = async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    if (req.query.status && allowedStatuses.includes(req.query.status)) filter.status = req.query.status;
    if (req.query.priority && allowedPriorities.includes(req.query.priority)) filter.priority = req.query.priority;
    if (req.query.search) filter.$or = [
      { title: { $regex: req.query.search, $options: "i" } },
      { description: { $regex: req.query.search, $options: "i" } }
    ];
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, tasks });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const errors = validateTask(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join("; ") });
    const task = await Task.create({
      user: req.userId,
      title: req.body.title.trim(),
      description: req.body.description || "",
      priority: req.body.priority || "Medium",
      status: req.body.status || "Pending",
      dueDate: req.body.dueDate || null
    });
    res.status(201).json({ success: true, task });
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, task });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const errors = validateTask(req.body, true);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join("; ") });
    const updates = {};
    ["title", "description", "priority", "status", "dueDate"].forEach(key => {
      if (req.body[key] !== undefined) updates[key] = key === "title" ? req.body[key].trim() : (key === "dueDate" && req.body[key] === "" ? null : req.body[key]);
    });
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, task });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, message: "Task deleted" });
  } catch (err) { next(err); }
};

exports.stats = async (req, res, next) => {
  try {
    const rows = await Task.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId) } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const counts = { total: 0, pending: 0, inProgress: 0, completed: 0 };
    rows.forEach(row => {
      counts.total += row.count;
      if (row._id === "Pending") counts.pending = row.count;
      if (row._id === "In Progress") counts.inProgress = row.count;
      if (row._id === "Completed") counts.completed = row.count;
    });
    res.json({ success: true, stats: counts });
  } catch (err) { next(err); }
};
