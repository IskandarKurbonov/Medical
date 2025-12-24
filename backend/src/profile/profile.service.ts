import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        employee: {
          include: {
            employeeCards: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    if (!user || !user.employee) {
      throw new NotFoundException('Профиль сотрудника не найден');
    }

    return user.employee;
  }

  async getMyCards(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        employeeId: true,
      },
    });

    if (!user || !user.employeeId) {
      throw new NotFoundException('Сотрудник не найден');
    }

    const cards = await this.prisma.employeeCard.findMany({
      where: {
        employeeId: user.employeeId,
      },
      include: {
        cardFields: {
          include: {
            fieldTemplate: true,
          },
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return cards;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        employeeId: true,
      },
    });

    if (!user || !user.employeeId) {
      throw new NotFoundException('Сотрудник не найден');
    }

    return this.prisma.employee.update({
      where: { id: user.employeeId },
      data: {
        firstName: updateProfileDto.firstName,
        lastName: updateProfileDto.lastName,
        middleName: updateProfileDto.middleName,
        position: updateProfileDto.position,
        phone: updateProfileDto.phone,
        department: updateProfileDto.department,
      },
    });
  }

  async uploadPhoto(userId: string, photoPath: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        employeeId: true,
      },
    });

    if (!user || !user.employeeId) {
      throw new NotFoundException('Сотрудник не найден');
    }

    return this.prisma.employee.update({
      where: { id: user.employeeId },
      data: {
        photoUrl: photoPath,
      },
    });
  }
}
