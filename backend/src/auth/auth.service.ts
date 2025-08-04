import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { SignUpDto } from '../users/dto/signup.dto';
import { SignInDto } from '../users/dto/signin.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signUp(signUpDto: SignUpDto) {
    try {
      const user = await this.usersService.createUser(signUpDto);
      const token = this.generateToken(user);
      
      this.logger.log(`User signed up successfully: ${user.email}`);
      
      return {
        message: 'User created successfully',
        user,
        token,
      };
    } catch (error) {
      this.logger.error(`Sign up failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  async signIn(signInDto: SignInDto) {
    try {
      const user = await this.usersService.validateUser(signInDto);
      const token = this.generateToken(user);
      
      this.logger.log(`User signed in successfully: ${user.email}`);
      
      return {
        message: 'Login successful',
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
        },
        token,
      };
    } catch (error) {
      this.logger.error(`Sign in failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  private generateToken(user: any) {
    const payload = {
      email: user.email,
      sub: user._id,
      name: user.name,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
} 