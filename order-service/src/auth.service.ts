import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  private readonly jwtSecret = process.env.JWT_SECRET || 'your-secret-key';

  async signup(name: string, email: string, password: string) {
    // Check if user already exists
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new this.userModel({
      name,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    // Generate token
    const token = jwt.sign({ userId: newUser._id }, this.jwtSecret, { expiresIn: '24h' });

    return {
      user: { id: newUser._id, name: newUser.name, email: newUser.email },
      token,
    };
  }

  async login(email: string, password: string) {
    // Find user
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate token
    const token = jwt.sign({ userId: user._id }, this.jwtSecret, { expiresIn: '24h' });

    return {
      user: { id: user._id, name: user.name, email: user.email },
      token,
    };
  }

  verifyToken(token: string) {
    try {
      return jwt.verify(token, this.jwtSecret);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async getUserById(userId: string) {
    try {
      const user = await this.userModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      return {
        id: user._id,
        name: user.name,
        email: user.email,
      };
    } catch (error) {
      throw new Error('User not found');
    }
  }

  async validateToken(token: string): Promise<UserDocument> {
    try {
      // For now, we'll do a simple token validation
      // In a real app, you'd verify JWT tokens here
      
      // Check if token exists in user document (you can add a token field to User schema)
      // For now, let's just return a mock validation
      
      // You can implement proper JWT verification here:
      // const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // const user = await this.userModel.findById(decoded.userId);
      
      // For now, return a mock user to prevent errors
      throw new HttpException('Token validation not implemented yet', HttpStatus.NOT_IMPLEMENTED);
      
    } catch (error) {
      throw new HttpException('Invalid token', HttpStatus.UNAUTHORIZED);
    }
  }
} 