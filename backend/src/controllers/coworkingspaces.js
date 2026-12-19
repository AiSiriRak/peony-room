const CoworkingSpace = require('../models/CoworkingSpace');
const Reservation = require('../models/Reservation');
const Invitation = require('../models/Invitation');
const { ErrorResponse, MSG } = require('../utils/error');

// @desc    Get all coworking spaces
// @route   GET /api/v1/coworking-spaces
// @access  Public
exports.getCoworkingSpaces = async (req, res, next) => {
    try {
        let query;

        // Copy req.query
        const reqQuery = { ...req.query };

        // Starting field
        const removeFields = ['select', 'sort', 'page', 'limit'];

        // Remove unrelated field
        removeFields.forEach((param) => delete reqQuery[param]);

        // Create query string
        let queryStr = JSON.stringify(reqQuery);

        // Prevent users from injecting raw MongoDB operators like ?field[$ne]=x
        queryStr = queryStr.replace(/\$/g, '');
        queryStr = queryStr.replace(
            /\b(gt|gte|lt|lte|in)\b/g,
            (match) => `$${match}`,
        );

        // Parse standard comparison operators
        const filter = JSON.parse(queryStr);

        if (typeof filter.name === 'string') {
            const trimmedName = filter.name.trim();
            if (trimmedName) {
                const escapedName = trimmedName.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    '\\$&',
                );
                filter.name = { $regex: escapedName, $options: 'i' };
            } else {
                delete filter.name;
            }
        }

        // Finding resource
        query = CoworkingSpace.find(filter);

        // Select Fields
        if (req.query.select) {
            const fields = req.query.select.split(',').join(' ');
            query = query.select(fields);
        }

        // Sort
        if (req.query.sort) {
            const sortBy = req.query.sort.split(',').join(' ');
            query = query.sort(sortBy);
        } else {
            query = query.sort('-createdAt');
        }

        // Pagination
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 25),
        );

        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;

        query = query.skip(startIndex).limit(limit);

        // Executing query
        const [total, coworkingspaces] = await Promise.all([
            CoworkingSpace.countDocuments(filter),
            query,
        ]);

        // Pagination info for response
        // Pagination info for response
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const pagination = {
            currentPage: page,
            totalPages,
            totalItems: total,
            limit,
        };

        if (endIndex < total) {
            pagination.next = {
                page: page + 1,
                limit,
            };
        }

        if (startIndex > 0) {
            pagination.prev = {
                page: page - 1,
                limit,
            };
        }

        res.status(200).json({
            success: true,
            count: coworkingspaces.length,
            pagination,
            data: coworkingspaces,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get a Co-working Space by ID
// @route   GET /api/v1/coworking-spaces/:id
// @access  Public
exports.getCoworkingSpace = async (req, res, next) => {
    try {
        // Find Co-working Space by ID
        const coworkingSpace = await CoworkingSpace.findById(req.params.id);

        // Co-working Space with the ID not found
        if (!coworkingSpace) {
            return next(
                new ErrorResponse(
                    MSG.COWORKING_SPACE_NOT_FOUND(req.params.id),
                    404,
                ),
            );
        }

        // Find all reservations associated with this co-working space
        const reservations = await Reservation.find({
            coworkingSpace: req.params.id,
        })
            .sort({ reserveDate: -1 })
            .populate('user', 'name email');

        // Found Co-working Space
        res.status(200).json({
            success: true,
            data: {
                ...coworkingSpace.toObject(),
                reservations,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new Co-working Space
// @route   POST /api/v1/coworking-spaces
// @access  Private
exports.createCoworkingSpace = async (req, res, next) => {
    try {
        // Create Co-working Space
        const coworkingSpace = await CoworkingSpace.create(req.body);

        res.status(201).json({
            success: true,
            data: coworkingSpace,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update a Co-working Space by ID
// @route   PUT /api/v1/coworking-spaces/:id
// @access  Private
exports.updateCoworkingSpace = async (req, res, next) => {
    try {
        // Find and update Co-working Space by ID
        const coworkingSpace = await CoworkingSpace.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            },
        );

        // Co-working Space with the ID not found
        if (!coworkingSpace) {
            return next(
                new ErrorResponse(
                    MSG.COWORKING_SPACE_NOT_FOUND(req.params.id),
                    404,
                ),
            );
        }

        // Update success
        res.status(200).json({
            success: true,
            data: coworkingSpace,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a Co-working Space by ID
// @route   DELETE /api/v1/coworking-spaces/:id
// @access  Private
exports.deleteCoworkingSpace = async (req, res, next) => {
    try {
        // Find Co-working Space by ID
        const coworkingSpace = await CoworkingSpace.findById(req.params.id);

        // Co-working Space with the ID not found
        if (!coworkingSpace) {
            return next(
                new ErrorResponse(
                    MSG.COWORKING_SPACE_NOT_FOUND(req.params.id),
                    404,
                ),
            );
        }

        // Get all reservation IDs of the Co-working Space
        const reservationIds = await Reservation.distinct('_id', {
            coworkingSpace: req.params.id,
        });

        // Delete Invitation that are relate the Co-working Space
        if (reservationIds.length > 0) {
            await Invitation.deleteMany({
                reservation: { $in: reservationIds },
            });
        }

        // Delete reservation from the Co-working Space with ID
        await Reservation.deleteMany({
            coworkingSpace: req.params.id,
        });

        // Delete Co-working Space with ID
        await CoworkingSpace.deleteOne({
            _id: req.params.id,
        });

        // Delete success
        res.status(200).json({
            success: true,
            data: {},
        });
    } catch (error) {
        next(error);
    }
};
