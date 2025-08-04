import { Injectable, ConflictException, UnauthorizedException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async createUser(signUpDto: SignUpDto): Promise<Omit<User, 'password'>> {
    try {
      const existingUser = await this.userModel.findOne({ 
        email: signUpDto.email.toLowerCase() 
      });
      
      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      const newUser = new this.userModel({
        email: signUpDto.email.toLowerCase(),
        name: signUpDto.name,
        password: signUpDto.password,
      });

      const savedUser = await newUser.save();
      this.logger.log(`New user created: ${savedUser.email}`);

      // Return user without password
      const { password, ...userWithoutPassword } = savedUser.toObject();
      return userWithoutPassword;
    } catch (error) {
      this.logger.error(`Error creating user: ${error.message}`, error.stack);
      throw error;
    }
  }

  async validateUser(signInDto: SignInDto): Promise<User> {
    try {
      const user = await this.userModel.findOne({ 
        email: signInDto.email.toLowerCase() 
      });

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const isPasswordValid = await (user as UserDocument).comparePassword(signInDto.password);
      
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();

      this.logger.log(`User logged in: ${user.email}`);
      return user;
    } catch (error) {
      this.logger.error(`Error validating user: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findById(id: string): Promise<User | null> {
    try {
      return await this.userModel.findById(id).exec();
    } catch (error) {
      this.logger.error(`Error finding user by ID: ${error.message}`, error.stack);
      return null;
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      return await this.userModel.findOne({ email: email.toLowerCase() }).exec();
    } catch (error) {
      this.logger.error(`Error finding user by email: ${error.message}`, error.stack);
      return null;
    }
  }
} 