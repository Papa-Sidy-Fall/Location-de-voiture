import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/app-error.js";
import { formatDateOnly, normalizeText } from "../utils/helpers.js";
import { fromDbListingStatus, fromDbUserRole, fromDbUserStatus, toDbListingStatus, } from "../utils/prisma-mappers.js";
const toAdminListing = (property) => {
    const firstImage = Array.isArray(property.images) ? property.images[0] : "";
    return {
        id: property.id,
        title: property.title,
        owner: property.ownerName,
        email: property.ownerEmail,
        phone: property.ownerPhone,
        location: property.location,
        price: property.price,
        status: fromDbListingStatus(property.status),
        date: formatDateOnly(property.createdAt),
        type: property.type,
        image: typeof firstImage === "string" ? firstImage : "",
    };
};
const toAdminRoleLabel = (role) => fromDbUserRole(role) === "admin" ? "Administrateur" : "Proprietaire";
export const listAdminListings = async (query) => {
    const where = {};
    if (query.status !== "all") {
        where.status = toDbListingStatus(query.status);
    }
    if (query.search && query.search.trim().length > 0) {
        where.OR = [
            {
                title: {
                    contains: query.search,
                },
            },
            {
                ownerName: {
                    contains: query.search,
                },
            },
            {
                location: {
                    contains: query.search,
                },
            },
            {
                type: {
                    contains: query.search,
                },
            },
        ];
    }
    const listings = await prisma.property.findMany({
        where,
        orderBy: {
            createdAt: "desc",
        },
    });
    return listings.map(toAdminListing);
};
export const updateListingStatus = async (id, status) => {
    try {
        const property = await prisma.property.update({
            where: {
                id,
            },
            data: {
                status: toDbListingStatus(status),
            },
        });
        return toAdminListing(property);
    }
    catch {
        throw new AppError("Listing not found", 404);
    }
};
export const deleteListing = async (id) => {
    try {
        await prisma.property.delete({
            where: {
                id,
            },
        });
    }
    catch {
        throw new AppError("Listing not found", 404);
    }
};
export const getAdminStats = async () => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const [totalAnnonces, pending, approved, rejected, totalUsers, newToday] = await prisma.$transaction([
        prisma.property.count(),
        prisma.property.count({
            where: {
                status: "PENDING",
            },
        }),
        prisma.property.count({
            where: {
                status: "APPROVED",
            },
        }),
        prisma.property.count({
            where: {
                status: "REJECTED",
            },
        }),
        prisma.user.count(),
        prisma.property.count({
            where: {
                createdAt: {
                    gte: todayStart,
                },
            },
        }),
    ]);
    return {
        totalAnnonces,
        pending,
        approved,
        rejected,
        totalUsers,
        newToday,
    };
};
export const listAdminUsers = async () => {
    const [users, listings] = await prisma.$transaction([
        prisma.user.findMany({
            orderBy: {
                joinDate: "desc",
            },
        }),
        prisma.property.findMany({
            select: {
                ownerEmail: true,
            },
        }),
    ]);
    const listingsByEmail = new Map();
    for (const listing of listings) {
        const key = normalizeText(listing.ownerEmail);
        listingsByEmail.set(key, (listingsByEmail.get(key) ?? 0) + 1);
    }
    return users.map((user) => ({
        id: user.id,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: toAdminRoleLabel(user.role),
        annonces: listingsByEmail.get(normalizeText(user.email)) ?? 0,
        status: fromDbUserStatus(user.status),
        joinDate: formatDateOnly(user.joinDate),
    }));
};
//# sourceMappingURL=admin.service.js.map